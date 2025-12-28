package com.examly.springapp.service;

import com.examly.springapp.model.TaskStatusLog;
import com.examly.springapp.repository.TaskStatusLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class TaskStatusLogServiceImpl implements TaskStatusLogService {

    @Autowired
    private TaskStatusLogRepository taskStatusLogRepository;
    
    private List<TaskStatusLog> logs = new ArrayList<>();
    private long counter = 1;

    @Override
    public TaskStatusLog add(TaskStatusLog log) {
        log.setId(counter++);
        logs.add(log);
        return log;
    }

    @Override
    public List<TaskStatusLog> getAll() {
        return logs;
    }

    @Override
    public TaskStatusLog getById(Long id) {
        return logs.stream()
                .filter(l -> l.getId().equals(id))
                .findFirst().orElse(null);
    }

    @Override
    public List<TaskStatusLog> getLogsByTask(Long taskId) {
        List<TaskStatusLog> result = new ArrayList<>();
        for (TaskStatusLog log : logs) {
            if (log.getTask() != null &&
                log.getTask().getId() != null &&
                log.getTask().getId().equals(taskId)) {
                result.add(log);
            }
        }
        return result;
    }

    @Override
    public List<TaskStatusLog> getByOldStatus(String oldStatus) {
        List<TaskStatusLog> result = new ArrayList<>();
        for (TaskStatusLog log : logs) {
            if (log.getOldStatus() != null && log.getOldStatus().equals(oldStatus)) {
                result.add(log);
            }
        }
        return result;
    }
}
