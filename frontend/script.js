
document.addEventListener("DOMContentLoaded", function () {

    // 1. Select all room cards
    const rooms = document.querySelectorAll(".room-card");

    // 2. Allowed room statuses
    const statuses = [
        "available",
        "occupied",
        "cleaning",
        "maintenance"
    ];

    // 3. Load saved room statuses
    let savedRooms = {};

    try {
        savedRooms = JSON.parse(
            localStorage.getItem("abrmsRoomStatuses")
        ) || {};
    } catch (error) {
        savedRooms = {};
    }

    // 4. Update dashboard summary
        function updateSummary() {
        document.getElementById("totalRooms").textContent = rooms.length;

        // Calculate Deluxe and Villa room counts
        const deluxeCount = document.querySelectorAll(
        '.room-card[data-room-type="deluxe"]'
        ).length;

        const villaCount = document.querySelectorAll(
        '.room-card[data-room-type="villa"]'
        ).length;

        // Display room type counts
        document.getElementById("deluxeRooms").textContent = deluxeCount;
        document.getElementById("villaRooms").textContent = villaCount;

        const counts = {
        
            available: 0,
            occupied: 0,
            cleaning: 0,
            maintenance: 0
        };

        rooms.forEach(room => {
            counts[room.dataset.status]++;
        });

        document.getElementById("availableRooms").textContent = counts.available;
        document.getElementById("occupiedRooms").textContent = counts.occupied;
        document.getElementById("cleaningRooms").textContent = counts.cleaning;
        document.getElementById("maintenanceRooms").textContent = counts.maintenance;
    // Calculate available Deluxe rooms
        const availableDeluxe = document.querySelectorAll(
        '.room-card[data-room-type="deluxe"][data-status="available"]'
        ).length;

    // Calculate available Villa rooms
        const availableVilla = document.querySelectorAll(
        '.room-card[data-room-type="villa"][data-status="available"]'
        ).length;

        // Display available room counts
        document.getElementById("availableDeluxe").textContent = availableDeluxe;
        document.getElementById("availableVilla").textContent = availableVilla;
    }

    // 5. Update individual room status
    function updateRoom(room, status) {

        if (!statuses.includes(status)) return;

        room.dataset.status = status;

        room.classList.remove(...statuses);
        room.classList.add(status);

        const badge = room.querySelector(".status-badge");

        badge.classList.remove(
            "status-available",
            "status-occupied",
            "status-cleaning",
            "status-maintenance"
        );

        badge.classList.add("status-" + status);
        badge.textContent = status.toUpperCase();

        const roomName = room.querySelector("h3").textContent;

        savedRooms[roomName] = status;

        localStorage.setItem(
            "abrmsRoomStatuses",
            JSON.stringify(savedRooms)
        );

        updateSummary();
    }

    // 6. Initialize all room cards
    rooms.forEach(room => {

        const roomName = room.querySelector("h3").textContent;

        const initialStatus =
            savedRooms[roomName] ||
            statuses.find(status => room.classList.contains(status)) ||
            "available";

        const select = room.querySelector(".room-status-select");

        select.value = initialStatus;

        updateRoom(room, initialStatus);

        select.addEventListener("change", function () {
            updateRoom(room, this.value);
        });

    });

    // 7. Room Search Functionality

   
// 7. Room Type Filter and Search

const roomSearch = document.getElementById("roomSearch");
const roomTypeFilter = document.getElementById("roomTypeFilter");

function filterRooms() {

    const searchText = roomSearch.value.trim().toLowerCase();
    const selectedType = roomTypeFilter.value;

    rooms.forEach(room => {

        const roomName = room.querySelector("h3")
            .textContent.toLowerCase();

        const roomType = room.dataset.roomType;

        const matchesSearch = roomName.includes(searchText);

        const matchesType =
            selectedType === "all" ||
            roomType === selectedType;

        if (matchesSearch && matchesType) {
            room.style.display = "";
        } else {
            room.style.display = "none";
        }

    });

}

// Search by room number
roomSearch.addEventListener("input", filterRooms);

// Filter by room type
roomTypeFilter.addEventListener("change", filterRooms);



    // 8. Booking Management - Save and Display Bookings

    const bookingForm = document.getElementById("bookingForm");
    const bookingTableBody = document.getElementById("bookingTableBody");

    // Load previously saved bookings
    let bookings = [];

    try {
        bookings = JSON.parse(
            localStorage.getItem("abrmsBookings")
        ) || [];

        if (!Array.isArray(bookings)) {
            bookings = [];
        }

    } catch (error) {
        bookings = [];
    }

    // Display booking records
    function displayBookings() {

        bookingTableBody.innerHTML = "";

        if (bookings.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 7;
            cell.textContent = "No bookings available";

            row.appendChild(cell);
            bookingTableBody.appendChild(row);

            return;
        }

        bookings.forEach(booking => {

            const row = document.createElement("tr");

            const values = [
                booking.guestName,
                booking.guestPhone,
                booking.bookingRoom,
                booking.checkIn,
                booking.checkOut,
                booking.guestCount,
                booking.bookingSource
            ];

            values.forEach(value => {

                const cell = document.createElement("td");
                cell.textContent = value;

                row.appendChild(cell);

            });

            bookingTableBody.appendChild(row);

        });
    }

    // Save booking when the form is submitted
    bookingForm.addEventListener("submit", function(event) {

        event.preventDefault();

        // Get guest details
        const guestName = document.getElementById("guestName").value.trim();
        const guestPhone = document.getElementById("guestPhone").value.trim();
        const bookingRoom = document.getElementById("bookingRoom").value;
        const checkIn = document.getElementById("checkIn").value;
        const checkOut = document.getElementById("checkOut").value;
        const guestCount = document.getElementById("guestCount").value;
        const bookingSource = document.getElementById("bookingSource").value;

        // Validate dates
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const checkInDate = new Date(checkIn + "T00:00:00");
        const checkOutDate = new Date(checkOut + "T00:00:00");

        if (!checkIn || !checkOut) {
            alert("Please select check-in and check-out dates.");
            return;
        }

        if (checkInDate < today) {
            alert("Check-in date cannot be in the past.");
            return;
        }

        if (checkOutDate <= checkInDate) {
            alert("Check-out date must be after check-in date.");
            return;
        }


// Check whether the selected room is already booked
const isRoomBooked = bookings.some(booking => {

    return (
        booking.bookingRoom === bookingRoom &&
        checkIn < booking.checkOut &&
        checkOut > booking.checkIn
    );

});

// Reject overlapping booking
if (isRoomBooked) {
    alert("This room is already booked for the selected dates. Please choose another date or room.");
    return;
}


        // Create booking object
        const newBooking = {
            guestName: guestName,
            guestPhone: guestPhone,
            bookingRoom: bookingRoom,
            checkIn: checkIn,
            checkOut: checkOut,
            guestCount: guestCount,
            bookingSource: bookingSource
        };
               // Save booking in localStorage
        try {

            const updatedBookings = [...bookings, newBooking];

            localStorage.setItem(
                "abrmsBookings",
                JSON.stringify(updatedBookings)
            );

            bookings = updatedBookings;

        } catch (error) {

            alert("Unable to save booking. Please try again.");
            return;
        }

        // Update booking table
        displayBookings();

        // Show success message
        alert("Guest booking saved successfully!");

        // Clear form after saving
        bookingForm.reset();

    });

    // Display existing bookings when page loads
    displayBookings();

    // Initial dashboard calculation
    updateSummary();

});