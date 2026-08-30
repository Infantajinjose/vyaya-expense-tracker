package com.vyaya.expensetracker.controller;

import com.vyaya.expensetracker.model.Transaction;
import com.vyaya.expensetracker.repository.TransactionRepository;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionRepository repository;

    public TransactionController(TransactionRepository repository) {
        this.repository = repository;
    }

    private String uid(Authentication auth) {
        return (String) auth.getPrincipal();
    }

    @GetMapping
    public ResponseEntity<List<Transaction>> getAll(
            Authentication auth,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Transaction.TransactionType type,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            @RequestParam(defaultValue = "date") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        String userId = uid(auth);
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        List<Transaction> all;
        if (startDate != null && endDate != null) {
            all = repository.findByUserIdAndDateBetween(userId, startDate, endDate);
        } else {
            all = repository.findByUserId(userId);
        }

        if (category != null) {
            all = all.stream().filter(t -> t.getCategory().equalsIgnoreCase(category)).toList();
        }
        if (type != null) {
            all = all.stream().filter(t -> t.getType() == type).toList();
        }

        return ResponseEntity.ok(all);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOne(Authentication auth, @PathVariable String id) {
        Optional<Transaction> tx = repository.findById(id);
        if (tx.isEmpty() || !tx.get().getUserId().equals(uid(auth))) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(tx.get());
    }

    @PostMapping
    public ResponseEntity<Transaction> create(Authentication auth, @Valid @RequestBody Transaction transaction) {
        transaction.setUserId(uid(auth));
        Transaction saved = repository.save(transaction);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(Authentication auth, @PathVariable String id,
                                     @Valid @RequestBody Transaction updated) {
        Optional<Transaction> existing = repository.findById(id);
        if (existing.isEmpty() || !existing.get().getUserId().equals(uid(auth))) {
            return ResponseEntity.notFound().build();
        }
        updated.setId(id);
        updated.setUserId(uid(auth));
        return ResponseEntity.ok(repository.save(updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(Authentication auth, @PathVariable String id) {
        Optional<Transaction> existing = repository.findById(id);
        if (existing.isEmpty() || !existing.get().getUserId().equals(uid(auth))) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportCsv(Authentication auth) {
        List<Transaction> txs = repository.findByUserId(uid(auth));
        StringBuilder sb = new StringBuilder("Date,Type,Category,Amount,Description\n");
        for (Transaction t : txs) {
            sb.append(t.getDate()).append(",")
              .append(t.getType()).append(",")
              .append(t.getCategory()).append(",")
              .append(t.getAmount()).append(",")
              .append(t.getDescription().replace(",", ";")).append("\n");
        }
        HttpHeaders headers = new HttpHeaders();
        headers.add(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=transactions.csv");
        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(sb.toString());
    }
}
