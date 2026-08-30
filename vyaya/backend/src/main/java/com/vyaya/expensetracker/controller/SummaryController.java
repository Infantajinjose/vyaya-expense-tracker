package com.vyaya.expensetracker.controller;

import com.vyaya.expensetracker.model.Transaction;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;
import org.springframework.data.mongodb.core.aggregation.MatchOperation;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.*;

import static org.springframework.data.mongodb.core.aggregation.Aggregation.*;

@RestController
@RequestMapping("/api/summary")
public class SummaryController {

    private final MongoTemplate mongoTemplate;

    public SummaryController(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    private String uid(Authentication auth) {
        return (String) auth.getPrincipal();
    }

    // Overall totals: income, expense, balance
    @GetMapping
    public Map<String, Object> summary(Authentication auth,
                                        @RequestParam(required = false) LocalDate startDate,
                                        @RequestParam(required = false) LocalDate endDate) {
        String userId = uid(auth);

        MatchOperation match = buildMatch(userId, startDate, endDate);

        Aggregation agg = newAggregation(
                match,
                group("type").sum("amount").as("total"),
                project("total").and("type").previousOperation()
        );

        AggregationResults<Document> results = mongoTemplate.aggregate(agg, "transactions", Document.class);

        double income = 0, expense = 0;
        for (Document doc : results.getMappedResults()) {
            String type = doc.getString("type");
            double total = doc.getDouble("total");
            if ("INCOME".equals(type)) income = total;
            else if ("EXPENSE".equals(type)) expense = total;
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("totalIncome", income);
        response.put("totalExpense", expense);
        response.put("balance", income - expense);
        return response;
    }

    // Category-wise breakdown (for pie chart)
    @GetMapping("/by-category")
    public List<Document> byCategory(Authentication auth,
                                      @RequestParam(required = false) LocalDate startDate,
                                      @RequestParam(required = false) LocalDate endDate) {
        String userId = uid(auth);
        MatchOperation match = buildMatch(userId, startDate, endDate);

        Aggregation agg = newAggregation(
                match,
                match(org.springframework.data.mongodb.core.query.Criteria.where("type").is("EXPENSE")),
                group("category").sum("amount").as("total"),
                project("total").and("category").previousOperation(),
                sort(org.springframework.data.domain.Sort.Direction.DESC, "total")
        );

        return mongoTemplate.aggregate(agg, "transactions", Document.class).getMappedResults();
    }

    // Monthly trend (for bar chart): income vs expense per month — grouped in Java
    // (dates are stored as LocalDate, not ISODate, so MongoDB date operators don't apply)
    @GetMapping("/monthly-trend")
    public List<Document> monthlyTrend(Authentication auth) {
        String userId = uid(auth);

        List<com.vyaya.expensetracker.model.Transaction> txs =
                mongoTemplate.find(
                        org.springframework.data.mongodb.core.query.Query.query(
                                org.springframework.data.mongodb.core.query.Criteria.where("userId").is(userId)
                        ),
                        com.vyaya.expensetracker.model.Transaction.class
                );

        // Group by "YYYY-MM" + type
        java.util.Map<String, Double> map = new java.util.TreeMap<>();
        for (com.vyaya.expensetracker.model.Transaction t : txs) {
            String key = t.getDate().toString().substring(0, 7) + "|" + t.getType().name();
            map.merge(key, t.getAmount(), Double::sum);
        }

        List<Document> result = new java.util.ArrayList<>();
        for (java.util.Map.Entry<String, Double> e : map.entrySet()) {
            String[] parts = e.getKey().split("\\|");
            Document doc = new Document();
            doc.put("month", parts[0]);
            doc.put("type", parts[1]);
            doc.put("total", e.getValue());
            result.add(doc);
        }
        return result;
    }

    private MatchOperation buildMatch(String userId, LocalDate startDate, LocalDate endDate) {
        org.springframework.data.mongodb.core.query.Criteria criteria =
                org.springframework.data.mongodb.core.query.Criteria.where("userId").is(userId);
        if (startDate != null && endDate != null) {
            criteria = criteria.and("date").gte(startDate).lte(endDate);
        }
        return match(criteria);
    }
}
