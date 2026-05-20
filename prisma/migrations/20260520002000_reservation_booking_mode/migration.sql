-- CreateEnum
CREATE TYPE "ReservationBookingMode" AS ENUM ('SHARED', 'PRIVATE', 'CUSTOM');

-- AlterTable
ALTER TABLE "reservation_requests"
ADD COLUMN "booking_mode" "ReservationBookingMode" NOT NULL DEFAULT 'SHARED';
