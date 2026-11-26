package com.example.taskmanager.task;
import com.example.taskmanager.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
@RestController @RequestMapping("/api/tasks")
public class TaskController {
  private final TaskRepository tasks; private final UserRepository users;
  public TaskController(TaskRepository tasks,UserRepository users){this.tasks=tasks;this.users=users;}
  public record TaskRequest(@NotBlank @Size(max=160) String title,@Size(max=2000) String description,TaskStatus status,TaskPriority priority,String category,LocalDate dueDate){}
  public record TaskResponse(Long id,String title,String description,TaskStatus status,TaskPriority priority,String category,LocalDate dueDate,String createdAt){}
  private TaskResponse dto(Task t){return new TaskResponse(t.getId(),t.getTitle(),t.getDescription(),t.getStatus(),t.getPriority(),t.getCategory(),t.getDueDate(),t.getCreatedAt().toString());}
  private Task owned(Long id,String email){Task t=tasks.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
    if(!t.getOwner().getEmail().equals(email))throw new ResponseStatusException(HttpStatus.NOT_FOUND); return t;}
  @GetMapping public List<TaskResponse> list(Authentication a,@RequestParam(required=false) TaskStatus status,@RequestParam(required=false) String q){
    List<Task> result=status==null?tasks.findAllByOwnerEmailOrderByCreatedAtDesc(a.getName()):tasks.findAllByOwnerEmailAndStatusOrderByCreatedAtDesc(a.getName(),status);
    if(q!=null&&!q.isBlank()){String term=q.toLowerCase();result=result.stream().filter(t->t.getTitle().toLowerCase().contains(term)||(t.getDescription()!=null&&t.getDescription().toLowerCase().contains(term))||(t.getCategory()!=null&&t.getCategory().toLowerCase().contains(term))).toList();}
    return result.stream().map(this::dto).toList();
  }
  @PostMapping @ResponseStatus(HttpStatus.CREATED) public TaskResponse create(Authentication a,@Valid @RequestBody TaskRequest r){
    var owner=users.findByEmail(a.getName()).orElseThrow(); Task t=new Task(); t.setOwner(owner); apply(t,r); return dto(tasks.save(t));
  }
  @GetMapping("/{id}") public TaskResponse get(Authentication a,@PathVariable Long id){return dto(owned(id,a.getName()));}
  @Transactional
  @PutMapping("/{id}")
public TaskResponse update(
        Authentication a,
        @PathVariable Long id,
        @Valid @RequestBody TaskRequest r) {

    Task t = owned(id, a.getName());
    apply(t, r);
    return dto(tasks.save(t));
}
@Transactional
@DeleteMapping("/{id}")
@ResponseStatus(HttpStatus.NO_CONTENT)
public void delete(
        Authentication a,
        @PathVariable Long id) {

    Task t = owned(id, a.getName());
    tasks.delete(t);
}
  @GetMapping("/dashboard") public Dashboard dashboard(Authentication a){
    List<Task> all=tasks.findAllByOwnerEmailOrderByCreatedAtDesc(a.getName());
    long todo=all.stream().filter(t->t.getStatus()==TaskStatus.TODO).count();
    long doing=all.stream().filter(t->t.getStatus()==TaskStatus.IN_PROGRESS).count();
    long done=all.stream().filter(t->t.getStatus()==TaskStatus.DONE).count();
    long overdue=all.stream().filter(t->t.getDueDate()!=null&&t.getDueDate().isBefore(LocalDate.now())&&t.getStatus()!=TaskStatus.DONE).count();
    return new Dashboard(all.size(),todo,doing,done,overdue);
  }
  public record Dashboard(long total,long todo,long inProgress,long done,long overdue){}
  private void apply(Task t,TaskRequest r){t.setTitle(r.title().trim());t.setDescription(r.description());t.setStatus(r.status()==null?TaskStatus.TODO:r.status());t.setPriority(r.priority()==null?TaskPriority.MEDIUM:r.priority());t.setCategory(r.category());t.setDueDate(r.dueDate());}
}
