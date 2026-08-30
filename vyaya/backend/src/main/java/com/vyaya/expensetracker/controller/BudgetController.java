package com.vyaya.expensetracker.controller;

import com.vyaya.expensetracker.model.Budget;
import com.vyaya.expensetracker.model.Transaction;
import com.vyaya.expensetracker.repository.BudgetRepository;
import com.vyaya.expensetracker.repository.TransactionRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;

    public BudgetController(BudgetRepository budgetRepository, TransactionRepository transactionRepository) {
        this.budgetRepository = budgetRepository;
        this.transactionRepository = transactionRepository;
    }

    private String uid(Authentication auth) {
        return (String) auth.getPrincipal();
    }

    @GetMapping
    public List<Budget> getBudgets(Authentication auth,
                                    @RequestParam(required = false) String month) {
        String userId = uid(auth);
        String targetMonth = month != null ? month : YearMonth.now().toString();
        return budgetRepository.findByUserIdAndMonth(userId, targetMonth);
    }

    @PostMapping
    public ResponseEntity<Budget> createOrUpdate(Authentication auth, @Valid @RequestBody Budget budget) {
        String userId = uid(auth);
        budget.setUserId(userId);

        Optional<Budget> existing = budgetRepository
                .findByUserIdAndCategoryAndMonth(userId, budget.getCategory(), budget.getMonth());
        existing.ifPresent(e -> budget.setId(e.getId()));

        return ResponseEntity.ok(budgetRepository.save(budget));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(Authentication auth, @PathVariable String id) {
        Optional<Budget> existing = budgetRepository.findById(id);
        if (existing.isEmpty() || !existing.get().getUserId().equals(uid(auth))) {
            return ResponseEntity.notFound().build();
        }
        budgetRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // Returns spend vs limit per category for the given month, with alert flags
    @GetMapping("/status")
    public List<Map<String, Object>> status(Authentication auth,
                                             @RequestParam(required = false) String month) {
        String userId = uid(auth);
        String targetMonth = month != null ? month : YearMonth.now().toString();

        YearMonth ym = YearMonth.parse(targetMonth);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        List<Budget> budgets = budgetRepository.findByUserIdAndMonth(userId, targetMonth);
        List<Transaction> txs = transactionRepository.findByUserIdAndDateBetween(userId, start, end);

        return budgets.stream().map(b -> {
            double spent = txs.stream()
                    .filter(t -> t.getType() == Transaction.TransactionType.EXPENSE)
                    .filter(t -> t.getCategory().equalsIgnoreCase(b.getCategory()))
                    .mapToDouble(Transaction::getAmount)
                    .sum();

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("category", b.getCategory());
            result.put("limit", b.getMonthlyLimit());
            result.put("spent", spent);
            result.put("remaining", b.getMonthlyLimit() - spent);
            result.put("percentUsed", b.getMonthlyLimit() > 0 ? (spent / b.getMonthlyLimit()) * 100 : 0);
            result.put("overBudget", spent > b.getMonthlyLimit());
            return result;
        }).toList();
    }
}
