package com.vyaya.expensetracker.repository;

import com.vyaya.expensetracker.model.Budget;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface BudgetRepository extends MongoRepository<Budget, String> {
    List<Budget> findByUserIdAndMonth(String userId, String month);
    Optional<Budget> findByUserIdAndCategoryAndMonth(String userId, String category, String month);
}
