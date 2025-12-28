package com.examly.springapp.controller;

import com.examly.springapp.model.TaskAssignment;
import com.examly.springapp.service.TaskAssignmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/assignments")
public class TaskAssignmentController {

    private final TaskAssignmentService service;

    public TaskAssignmentController(TaskAssignmentService service) {
        this.service = service;
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getAssignmentsByUser(@PathVariable Long userId) {
        List<TaskAssignment> result = service.getAssignmentsByUser(userId);

        if (result.isEmpty()) {
            return ResponseEntity.status(204)
                    .body("No assignments found for user id: " + userId);
        }

        return ResponseEntity.status(204).build();
    }
}
