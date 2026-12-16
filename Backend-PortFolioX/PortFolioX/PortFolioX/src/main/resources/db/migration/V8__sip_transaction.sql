CREATE TABLE sip_transaction (
    transaction_id VARCHAR(255) NOT NULL PRIMARY KEY,
    holding_id VARCHAR(255) NOT NULL,
    transaction_date DATE NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    nav DECIMAL(15,4) NOT NULL,
    units DECIMAL(18,8) NOT NULL,
    CONSTRAINT fk_sip_transaction_holding
        FOREIGN KEY (holding_id) REFERENCES sip_holding(holding_id),
    CONSTRAINT chk_sip_transaction_amount_positive CHECK (amount > 0),
    CONSTRAINT chk_sip_transaction_nav_positive CHECK (nav > 0),
    CONSTRAINT chk_sip_transaction_units_positive CHECK (units > 0),
    INDEX idx_sip_transaction_holding_date (holding_id, transaction_date)
);
