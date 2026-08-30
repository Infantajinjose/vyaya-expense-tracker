package com.vyaya.expensetracker.controller;

import com.vyaya.expensetracker.model.Transaction;
import com.vyaya.expensetracker.repository.TransactionRepository;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/insights")
public class InsightController {

    private final TransactionRepository repository;

    public InsightController(TransactionRepository repository) {
        this.repository = repository;
    }

    private String uid(Authentication auth) {
        return (String) auth.getPrincipal();
    }

    @GetMapping
    public List<Map<String, String>> getInsights(Authentication auth) {
        String userId = uid(auth);
        List<Transaction> transactions = repository.findByUserId(userId);
        List<Map<String, String>> insights = new ArrayList<>();

        if (transactions == null || transactions.isEmpty()) {
            insights.add(Map.of("type", "info", "message", "Not enough data to generate machine insights."));
            return insights;
        }

        Map<String, List<Transaction>> expensesByCategory = transactions.stream()
                .filter(t -> t.getType() == Transaction.TransactionType.EXPENSE)
                .collect(Collectors.groupingBy(Transaction::getCategory));

        for (Map.Entry<String, List<Transaction>> entry : expensesByCategory.entrySet()) {
            String category = entry.getKey();
            List<Transaction> txs = entry.getValue();

            if (txs.size() < 2) continue;

            double sum = 0;
            for (Transaction t : txs) sum += t.getAmount();
            double mean = sum / txs.size();

            double varianceSum = 0;
            for (Transaction t : txs) {
                varianceSum += Math.pow(t.getAmount() - mean, 2);
            }
            double stdDev = Math.sqrt(varianceSum / txs.size());

            txs.sort(Comparator.comparing(Transaction::getDate).reversed());
            Transaction latest = txs.get(0);

            if (stdDev > 0 && latest.getAmount() > (mean + 1.5 * stdDev)) {
                insights.add(Map.of(
                        "type", "warning",
                        "message", String.format("Anomaly Detected: Recent %s expense of ₹%.2f is significantly higher than your average of ₹%.2f.", category, latest.getAmount(), mean)
                ));
            }
            
            if (txs.size() >= 4) {
                insights.add(Map.of(
                    "type", "prediction",
                    "message", String.format("Predictive Trend: Based on past data, your expected average spend for %s is around ₹%.2f per transaction.", category, mean)
                ));
            }
        }
        
        if (insights.isEmpty()) {
            insights.add(Map.of("type", "success", "message", "Your spending patterns look perfectly normal. No anomalies detected."));
        }

        return insights;
    }
}
