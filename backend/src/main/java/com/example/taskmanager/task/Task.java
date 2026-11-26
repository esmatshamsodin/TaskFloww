package com.example.taskmanager.task;
import com.example.taskmanager.user.AppUser;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
@Entity @Table(name="tasks")
public class Task {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
  @Column(nullable=false,length=160) private String title;
  @Column(length=2000) private String description;
  @Enumerated(EnumType.STRING) @Column(nullable=false) private TaskStatus status=TaskStatus.TODO;
  @Enumerated(EnumType.STRING) @Column(nullable=false) private TaskPriority priority=TaskPriority.MEDIUM;
  private String category;
  private LocalDate dueDate;
  @Column(nullable=false) private LocalDateTime createdAt=LocalDateTime.now();
  @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="user_id") private AppUser owner;
  public Task() {}
  public Long getId(){return id;} public String getTitle(){return title;} public String getDescription(){return description;}
  public TaskStatus getStatus(){return status;} public TaskPriority getPriority(){return priority;} public String getCategory(){return category;}
  public LocalDate getDueDate(){return dueDate;} public LocalDateTime getCreatedAt(){return createdAt;} public AppUser getOwner(){return owner;}
  public void setTitle(String v){title=v;} public void setDescription(String v){description=v;} public void setStatus(TaskStatus v){status=v;}
  public void setPriority(TaskPriority v){priority=v;} public void setCategory(String v){category=v;} public void setDueDate(LocalDate v){dueDate=v;}
  public void setOwner(AppUser v){owner=v;}
}
