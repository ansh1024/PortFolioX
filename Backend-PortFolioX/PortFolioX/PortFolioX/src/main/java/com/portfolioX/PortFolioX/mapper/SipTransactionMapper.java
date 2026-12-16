package com.portfolioX.PortFolioX.mapper;

import com.portfolioX.PortFolioX.dto.SipTransactionResponseDTO;
import com.portfolioX.PortFolioX.entity.SipTransaction;

public final class SipTransactionMapper {
    private SipTransactionMapper() { }

    public static SipTransactionResponseDTO toResponseDTO(SipTransaction transaction) {
        SipTransactionResponseDTO dto = new SipTransactionResponseDTO();
        dto.setTransactionId(transaction.getTransactionId());
        dto.setHoldingId(transaction.getHolding().getHoldingId());
        dto.setTransactionDate(transaction.getTransactionDate());
        dto.setAmount(transaction.getAmount());
        dto.setNav(transaction.getNav());
        dto.setUnits(transaction.getUnits());
        return dto;
    }
}
