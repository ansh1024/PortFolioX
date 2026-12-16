package com.portfolioX.PortFolioX.repository;

import com.portfolioX.PortFolioX.entity.SipTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface SipTransactionRepo extends JpaRepository<SipTransaction, String> {
    @Query(value = """
            SELECT MAX(CAST(transaction_id AS UNSIGNED))
            FROM sip_transaction
            WHERE transaction_id REGEXP '^[0-9]+$'
            """, nativeQuery = true)
    Long findMaxNumericTransactionId();

    List<SipTransaction> findAllByHolding_HoldingIdAndHolding_User_UserId(
            String holdingId, Long userId);

    List<SipTransaction> findAllByHolding_HoldingIdOrderByTransactionDateAsc(
            String holdingId);

    Optional<SipTransaction> findByTransactionIdAndHolding_User_UserId(
            String transactionId, Long userId);

    boolean existsByHolding_HoldingId(String holdingId);
}
