const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { randomUUID } = require("crypto");

initializeApp();

const db = getFirestore();

const fares = {
  Ordinary: 20,
  Express: 40,
  AC: 60
};

exports.createBooking = onCall(
  { region: "asia-south1" },
  async (request) => {

    if (!request.auth) {
      throw new HttpsError(
        "unauthenticated",
        "Please login first."
      );
    }

    const { passengerName, from, to, travelDate, busType } =
      request.data;

    if (!passengerName || !from || !to || !travelDate ||
        !fares[busType]) {
      throw new HttpsError(
        "invalid-argument",
        "Please enter valid booking details."
      );
    }

    if (from.trim().toLowerCase() === to.trim().toLowerCase()) {
      throw new HttpsError(
        "invalid-argument",
        "Starting point and destination must differ."
      );
    }

    const bookingRef = db.collection("bookings").doc();
    const passId = randomUUID();

    await bookingRef.set({
      userId: request.auth.uid,
      passengerName,
      from,
      to,
      travelDate,
      busType,
      fare: fares[busType],
      passId,
      status: "Pending",
      createdAt: FieldValue.serverTimestamp()
    });

    return {
      bookingId: bookingRef.id,
      passId,
      fare: fares[busType],
      status: "Pending"
    };
  }
);
exports.updateBookingStatus = onCall(
  { region: "asia-south1" },
  async (request) => {

    if (!request.auth) {
      throw new HttpsError(
        "unauthenticated",
        "Please login first."
      );
    }

    const adminRef = db.collection("admins")
      .doc(request.auth.uid);

    const adminSnap = await adminRef.get();

    if (!adminSnap.exists ||
        adminSnap.data().role !== "admin") {
      throw new HttpsError(
        "permission-denied",
        "Admin access required."
      );
    }

    const { bookingId, status } = request.data;

    if (!bookingId ||
        !["Approved", "Rejected"].includes(status)) {
      throw new HttpsError(
        "invalid-argument",
        "Invalid booking details."
      );
    }

    const bookingRef = db.collection("bookings")
      .doc(bookingId);

    const bookingSnap = await bookingRef.get();

    if (!bookingSnap.exists) {
      throw new HttpsError(
        "not-found",
        "Booking not found."
      );
    }

    await bookingRef.update({
      status: status
    });

    return {
      success: true,
      status: status
    };
  }
);
exports.listBookings = onCall(
  { region: "asia-south1" },
  async (request) => {

    if (!request.auth) {
      throw new HttpsError(
        "unauthenticated",
        "Please login first."
      );
    }

    const adminSnap = await db
      .collection("admins")
      .doc(request.auth.uid)
      .get();

    if (!adminSnap.exists ||
        adminSnap.data().role !== "admin") {
      throw new HttpsError(
        "permission-denied",
        "Admin access required."
      );
    }

    const snapshot = await db
      .collection("bookings")
      .orderBy("createdAt", "desc")
      .get();

    return snapshot.docs.map((doc) => ({
      bookingId: doc.id,
      ...doc.data()
    }));
  }
);