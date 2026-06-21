package com.examly.springapp.controller;

import com.examly.springapp.model.User;
import com.examly.springapp.service.UserService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService service;
    
    public UserController(UserService service) {
        this.service = service;
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        service.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
        
    @GetMapping("/role/{role}")
    public ResponseEntity<?> getUsersByRole(@PathVariable String role) {
    List<User> result = service.getUsersByRole(role);
    return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<User> addUser(@RequestBody User user) {
        User saved = service.addUser(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping
    public ResponseEntity<List<User>> getUsers() {
    List<User> users = service.getAllUsers();
    if (users.isEmpty()) {
        return ResponseEntity.noContent().build(); 
    }
    return ResponseEntity.ok(users); 
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUser(@PathVariable Long id) {
        User user = service.getUserById(id);
         if (user == null) {
            return ResponseEntity.status(404).body(null);
         }
        return ResponseEntity.ok(user);
    }

    @PutMapping("/{id}")
    public ResponseEntity<User> update(@PathVariable Long id, @RequestBody User user) {
        User updated = service.updateUser(id, user);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/page/{page}/{size}")

    public ResponseEntity<Object> getUserPage(
        @PathVariable int page,
        @PathVariable int size) {

    List<User> allUsers = service.getAllUsers();

    int totalElements = allUsers.size();
    int totalPages = (int) Math.ceil((double) totalElements / size);

    int start = page * size;
    int end = Math.min(start + size, totalElements);

    List<User> content = new ArrayList<>();
    if (start < totalElements) {
        content = allUsers.subList(start, end);
    }

    Map<String, Object> pageable = new HashMap<>();
    pageable.put("pageNumber", page);
    pageable.put("pageSize", size);

    Map<String, Object> response = new HashMap<>();
    response.put("pageable", pageable);
    response.put("content", content);
    response.put("totalElements", totalElements);
    response.put("totalPages", totalPages);

    return ResponseEntity.ok(response);
}

}
