package com.vyaya.expensetracker.repository;

import com.vyaya.expensetracker.model.Transaction;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;

public interface TransactionRepository extends MongoRepository<Transaction, String> {

    List<Transaction> findByUserId(String userId);

    List<Transaction> findByUserIdAndDateBetween(String userId, LocalDate start, LocalDate end);

    List<Transaction> findByUserIdAndCategory(String userId, String category);

    List<Transaction> findByUserIdAndType(String userId, Transaction.TransactionType type);
}
