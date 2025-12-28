package com.examly.springapp.service;

import com.examly.springapp.model.TaskStatusLog;
import java.util.List;

public interface TaskStatusLogService {
    TaskStatusLog add(TaskStatusLog log);
    List<TaskStatusLog> getAll();
    TaskStatusLog getById(Long id);
    List<TaskStatusLog> getLogsByTask(Long taskId); 
    List<TaskStatusLog> getByOldStatus(String oldStatus);
}
