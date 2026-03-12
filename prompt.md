# Objective
Finish the integration between the Angular frontend and ASP.NET Core API backend for the Academic Hub System. Currently, the backend has implemented DbContext, Services, Repositories, and basic Authentication/Student controllers. The frontend is currently using `localStorage` and Signals for mock state. You need to connect the frontend to the real backend and finish the remaining backend controllers.

# Task 1: Complete the Backend ASP.NET Core API
1. Create the missing controllers in `Backend/Controllers`:
   - `CoursesController.cs`: Inject `ICourseService`. Add endpoints:
     - `GET /api/courses` (Roles: "Admin,Student").
     - `POST /api/courses` (Roles: "Admin").
     - `PUT /api/courses/{id}` (Roles: "Admin").
     - `DELETE /api/courses/{id}` (Roles: "Admin").
   - `EnrollmentsController.cs`: Inject `IEnrollmentService` and `ApplicationDbContext`. Add endpoints:
     - `POST /api/enrollments` (Roles: "Admin")
     - `GET /api/enrollments/student/{studentId}` (Roles: "Admin,Student"). Include course navigation property.
     - `GET /api/enrollments/course/{courseId}` (Roles: "Admin,Student"). Include student navigation property.
   - `AttendanceController.cs`: Inject `IAttendanceService` and `ApplicationDbContext`. Add endpoints:
     - `POST /api/attendance` (Roles: "Admin")
     - `GET /api/attendance/course/{courseId}` (Roles: "Admin,Student"). Include student navigation property.
   - `MarksController.cs`: Inject `IMarkService` and `ApplicationDbContext`. Add endpoints:
     - `POST /api/marks` (Roles: "Admin")
     - `GET /api/marks/student/{studentId}` (Roles: "Admin,Student"). Include course navigation property.
   - `DashboardController.cs`: Inject `IDashboardService`. Add endpoints:
     - `GET /api/dashboard/admin` (Roles: "Admin")
     - `GET /api/dashboard/student/{studentId}` (Roles: "Admin,Student")

# Task 2: Configure the Angular Frontend Interceptor
1. Create `src/app/core/interceptors/auth.interceptor.ts`. It should grab `localStorage.getItem('jwtToken')` and attach `Authorization: Bearer <token>` to all HTTP requests.
2. In `src/app/app.config.ts`, update the `provideHttpClient` call to load the new interceptor:
   ```typescript
   import { provideHttpClient, withInterceptors } from '@angular/common/http';
   import { authInterceptor } from './core/interceptors/auth.interceptor';
   
   // In providers array:
   provideHttpClient(withInterceptors([authInterceptor]))
   ```

# Task 3: Refactor Angular Services to HTTP
Currently, files like `src/app/core/services/auth.service.ts`, `student.service.ts`, `course.service.ts`, `attendance.service.ts`, and `mark.service.ts` use `localStorage`.

Refactor all of these to inject Angular's `HttpClient`. Keep the Signal-based state architecture (e.g. `users = signal<User[]>([])`) but populate/hydrate them via HTTP calls to `http://localhost:5000/api`.

**Critical Instructions for `auth.service.ts`**
- In `login()`, issue an HTTP `POST` to `http://localhost:5000/api/auth/login` with `{ email, password, role }`.
- In `signup()`, issue an HTTP `POST` to `http://localhost:5000/api/auth/register` with `{ email, password, role: 'Student' }`.
- Extract the `token` from the backend `AuthResponseDto` and store it in `localStorage.setItem('jwtToken', response.token)`.
- Rewrite `login.component.ts` and `signup.component.ts` to `.subscribe()` to these new HTTP-based methods since they can no longer be purely synchronous calls.

**Critical Instructions for Data Services (`course`, `student`, etc)**
- You must alter the frontend models from using string IDs like `STU1234` to integer IDs (e.g. `id: number`) to match the backend SQL database `Identity` primary keys.
