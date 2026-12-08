# MediSlot Clinic Appointment Booking

MediSlot is a React + Express appointment system backed by MongoDB/Mongoose. The project is organized into `frontend/` and `backend/`.

## Requirements

- Node.js 18 or newer and npm
- MongoDB Community Server or a MongoDB Atlas database

## Setup and run

1. Start MongoDB locally, or create an Atlas database.
2. In `backend/`, copy `.env.example` to `.env`, set `MONGO_URI` and a private random `JWT_SECRET`, then install and seed:

   ```sh
   cd backend
   cp .env.example .env
   npm install
   npm run seed
   npm start
   ```

   The API listens on `http://localhost:5000` by default. `npm run seed` inserts three doctors, including one unavailable doctor. To also create a doctor login, set `SEED_DOCTOR_EMAIL` and `SEED_DOCTOR_PASSWORD` in `.env` before running the seed command.
3. In a separate terminal, configure and run the frontend:

   ```sh
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

   Open the Vite URL (normally `http://localhost:5173`). Register patient accounts with `POST /api/v1/auth/register`; registration always creates a patient regardless of any supplied role.

The backend can also be started with `node server.js` from `backend/`. Never commit either `.env`; the example files contain placeholders only.

## API

All application endpoints are under `/api/v1`:

| Method | Path | Access |
| --- | --- | --- |
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/doctors` | Public; 60-second cache |
| PATCH | `/doctors/:id` | Doctor |
| POST | `/appointments` | Patient |
| GET | `/appointments/my` | Patient |
| PATCH | `/appointments/:id/cancel` | Owning patient |
| PATCH | `/appointments/:id/status` | Doctor |

Protected requests use `Authorization: Bearer <token>`. Doctor records can be seeded using `npm run seed`. Optional doctor credentials are sourced from the local environment, and password hashes are never returned by API responses.

## Richardson Maturity Model

The API reaches Level 2: resources have distinct URIs and use HTTP methods and status codes to express operations and outcomes.
It does not reach Level 3 because responses do not provide hypermedia links that guide clients to subsequent actions.

## Performance evidence to capture

Build the frontend with `cd frontend && npm run build`. Vite emits a separate lazy-loaded DoctorPanel chunk; use the build output and browser DevTools Network tab (Slow 3G, open `/doctor`) to capture the screenshots required for the exam report. The live before/after build measurements and browser screenshots must be captured on the submission machine; they are not fabricated here.

| Build | Main JS bundle (bytes, uncompressed) |
| --- | ---: |
| Before lazy-loading DoctorPanel (eager import) | 175,548 |
| After lazy-loading DoctorPanel | 176,382 |

The lazy build also emits `DoctorPanel-BX3QmO-e.js` (543 bytes); the main entry includes the dynamic-import loader, so its measured size is not smaller for this minimal panel.

For the API timing evidence, call `GET /api/v1/doctors` once after starting the backend (MISS), then repeat it before the 60-second TTL expires (HIT). Record six Postman response times from a fresh cache window; the server includes `X-Cache: MISS` or `X-Cache: HIT`.

| Request | Attempt 1 (ms) | Attempt 2 (ms) | Attempt 3 (ms) | Average (ms) |
| --- | ---: | ---: | ---: | ---: |
| MISS | Record locally | Record locally | Record locally | Calculate locally |
| HIT | Record locally | Record locally | Record locally | Calculate locally |

Interpretation: HIT responses are served from process memory and should generally be faster than MISS responses, though actual measurements depend on MongoDB and machine/network load.

## Scaling analysis

With three backend instances, each `node-cache` is local, so cache contents and invalidations differ; replace it with a shared cache such as Redis.
An in-process EventEmitter reaches only the instance handling the booking; publish reminders to a shared queue/broker with durable workers.
Two instances can both pass the read-before-write slot clash check at once; a unique partial MongoDB index on active doctor/date/time slots now provides the cross-instance constraint, and a transaction is appropriate if booking later writes multiple related documents.
Keep API instances stateless: share durable coordination/state externally and use signed tokens rather than instance-local session state.

## Exam evidence checklist

Capture genuine local screenshots for appointment cards and filters, successful booking, a duplicate-slot `409`, Vite’s DoctorPanel chunk, the Slow 3G Network request, `X-Cache` MISS/HIT headers, request logging before `[REMINDER] done`, and the saved MongoDB Appointment document. Add the screenshots and measured tables to the exam PDF report before submission. The server responds to booking without waiting for the two-second reminder simulation.

For submission, publish the repository as `itue301-exam-[roll-number]-[batch]` and name the completed report `[RollNo]_SetB_Report.pdf`; include the final commit SHA with the repository link.
