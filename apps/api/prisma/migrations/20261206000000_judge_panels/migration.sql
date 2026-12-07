ALTER TABLE "JudgeAssignment"
  DROP CONSTRAINT "JudgeAssignment_seat_range",
  ADD CONSTRAINT "JudgeAssignment_seat_range" CHECK ("seat" BETWEEN 1 AND 20);
