package com.vyaya.expensetracker.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "budgets")
public class Budget {

    @Id
    private String id;

    @NotBlank
    private String userId;

    @NotBlank
    private String category;

    @Positive
    private double monthlyLimit;

    // format: "2026-08"
    @NotBlank
    private String month;

    public Budget() {}

    public Budget(String userId, String category, double monthlyLimit, String month) {
        this.userId = userId;
        this.category = category;
        this.monthlyLimit = monthlyLimit;
        this.month = month;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public double getMonthlyLimit() { return monthlyLimit; }
    public void setMonthlyLimit(double monthlyLimit) { this.monthlyLimit = monthlyLimit; }

    public String getMonth() { return month; }
    public void setMonth(String month) { this.month = month; }
}
