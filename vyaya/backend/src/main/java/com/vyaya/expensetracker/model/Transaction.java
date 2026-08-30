package com.vyaya.expensetracker.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;

@Document(collection = "transactions")
public class Transaction {

    @Id
    private String id;

    private String userId;

    @NotNull(message = "type is required")
    private TransactionType type; // INCOME or EXPENSE

    @NotBlank(message = "category is required")
    private String category;

    @Positive(message = "amount must be positive")
    private double amount;

    @NotBlank(message = "description is required")
    private String description;

    @NotNull(message = "date is required")
    private LocalDate date;

    public Transaction() {}

    public Transaction(String userId, TransactionType type, String category,
                        double amount, String description, LocalDate date) {
        this.userId = userId;
        this.type = type;
        this.category = category;
        this.amount = amount;
        this.description = description;
        this.date = date;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public TransactionType getType() { return type; }
    public void setType(TransactionType type) { this.type = type; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public enum TransactionType {
        INCOME, EXPENSE
    }
}
