package com.portfolioX.PortFolioX.service;

import com.portfolioX.PortFolioX.dto.SipTransactionRequestDTO;
import com.portfolioX.PortFolioX.dto.SipTransactionResponseDTO;
import com.portfolioX.PortFolioX.entity.SipHolding;
import com.portfolioX.PortFolioX.entity.SipTransaction;
import com.portfolioX.PortFolioX.exception.ResourceNotFoundException;
import com.portfolioX.PortFolioX.mapper.SipTransactionMapper;
import com.portfolioX.PortFolioX.repository.SipHoldingRepo;
import com.portfolioX.PortFolioX.repository.SipTransactionRepo;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Service
public class SipTransactionService {
    private static final BigDecimal ZERO = BigDecimal.ZERO;
    private static final int UNIT_SCALE = 8;
    private static final Object ID_LOCK = new Object();
    private final SipTransactionRepo transactionRepo;
    private final SipHoldingRepo holdingRepo;

    public SipTransactionService(SipTransactionRepo transactionRepo, SipHoldingRepo holdingRepo) { this.transactionRepo = transactionRepo; this.holdingRepo = holdingRepo; }

    @Transactional
    public SipTransactionResponseDTO createTransaction(SipTransactionRequestDTO request) {
        long userId = authenticatedUserId(); SipHolding holding = ownedHolding(request.getHoldingId(), userId); validate(request);
        SipTransaction transaction = new SipTransaction(); transaction.setTransactionId(nextTransactionId()); transaction.setHolding(holding); apply(request, transaction);
        SipTransaction saved = transactionRepo.save(transaction); recalculate(holding); return SipTransactionMapper.toResponseDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<SipTransactionResponseDTO> getTransactions(String holdingId) {
        long userId = authenticatedUserId(); ownedHolding(holdingId, userId);
        return transactionRepo.findAllByHolding_HoldingIdOrderByTransactionDateAsc(holdingId).stream().map(SipTransactionMapper::toResponseDTO).toList();
    }

    @Transactional
    public SipTransactionResponseDTO updateTransaction(String transactionId, SipTransactionRequestDTO request) {
        long userId = authenticatedUserId(); SipHolding holding = ownedHolding(request.getHoldingId(), userId);
        SipTransaction transaction = transactionRepo.findByTransactionIdAndHolding_User_UserId(transactionId, userId).orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        if (!transaction.getHolding().getHoldingId().equals(holding.getHoldingId())) throw new ResourceNotFoundException("Transaction not found");
        validate(request); apply(request, transaction); SipTransaction updated = transactionRepo.save(transaction); recalculate(holding); return SipTransactionMapper.toResponseDTO(updated);
    }

    @Transactional
    public void deleteTransaction(String transactionId) {
        long userId = authenticatedUserId(); SipTransaction transaction = transactionRepo.findByTransactionIdAndHolding_User_UserId(transactionId, userId).orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        SipHolding holding = transaction.getHolding(); transactionRepo.delete(transaction); transactionRepo.flush(); recalculate(holding);
    }

    private SipHolding ownedHolding(String holdingId, long userId) { return holdingRepo.findByHoldingIdAndUser_UserId(holdingId, userId).orElseThrow(() -> new ResourceNotFoundException("Holding not found")); }
    private void apply(SipTransactionRequestDTO request, SipTransaction transaction) { transaction.setTransactionDate(request.getTransactionDate()); transaction.setAmount(request.getAmount()); transaction.setNav(request.getNav()); transaction.setUnits(request.getAmount().divide(request.getNav(), UNIT_SCALE, RoundingMode.HALF_UP)); }
    private void validate(SipTransactionRequestDTO request) { if (request.getTransactionDate() == null || request.getTransactionDate().isAfter(LocalDate.now())) throw new IllegalArgumentException("Transaction date cannot be in the future"); if (request.getAmount() == null || request.getAmount().compareTo(ZERO) <= 0) throw new IllegalArgumentException("Amount must be positive"); if (request.getNav() == null || request.getNav().compareTo(ZERO) <= 0) throw new IllegalArgumentException("NAV must be positive"); }
    private void recalculate(SipHolding holding) { List<SipTransaction> transactions = transactionRepo.findAllByHolding_HoldingIdOrderByTransactionDateAsc(holding.getHoldingId()); if (transactions.isEmpty()) return; holding.setUnits(transactions.stream().map(SipTransaction::getUnits).reduce(ZERO, BigDecimal::add)); holding.setInvestedAmount(transactions.stream().map(SipTransaction::getAmount).reduce(ZERO, BigDecimal::add)); holdingRepo.save(holding); }
    private long authenticatedUserId() { Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal(); try { return Long.parseLong(principal.toString()); } catch (RuntimeException ex) { throw new IllegalStateException("Authenticated user is unavailable", ex); } }
    private String nextTransactionId() { synchronized (ID_LOCK) { Long max = transactionRepo.findMaxNumericTransactionId(); return String.valueOf(max == null ? 101L : max + 1); } }
}
