package com.examly.springapp.controller;

import com.examly.springapp.model.TaskStatusLog;
import com.examly.springapp.service.TaskStatusLogService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import java.util.List;

@RestController
@RequestMapping("/api/status-logs")
public class TaskStatusLogController {

    private final TaskStatusLogService service;

    public TaskStatusLogController(TaskStatusLogService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<TaskStatusLog> add(@RequestBody TaskStatusLog log) {
        TaskStatusLog saved = service.add(log);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping
    public ResponseEntity<List<TaskStatusLog>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskStatusLog> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @GetMapping("/old/{oldStatus}")
    public ResponseEntity<?> getByOldStatus(@PathVariable String oldStatus) {
    List<TaskStatusLog> result = service.getByOldStatus(oldStatus);

    if (result.isEmpty()) {
        return ResponseEntity.status(204)
                .body("No logs found with oldStatus: " + oldStatus);
    }

    return ResponseEntity.ok(result);
    }

    @GetMapping("/task/{taskId}")
    public ResponseEntity<List<TaskStatusLog>> getLogsByTask(@PathVariable Long taskId) {
        return ResponseEntity.ok(service.getLogsByTask(taskId)); // ✔ fixed
    }
}
