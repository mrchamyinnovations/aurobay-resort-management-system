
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
    // Booking Search Input
    const bookingSearch = document.getElementById("bookingSearch");
    const bookingFormTitle = document.getElementById("bookingFormTitle");
    const saveBookingButton = document.getElementById("saveBooking");
    const cancelEditButton = document.getElementById("cancelEdit");

// Store the booking currently being edited
let editingBookingId = null;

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
    // Generate unique Booking ID
    function generateBookingId() {
        let bookingId;
        do{
            bookingId = "ABR-"+Date.now()+ "-" +Math.floor(Math.random()*10000);
        }while(bookings.some(booking=>booking.bookingId===bookingId));
            return bookingId;
        }
    
    

// Add ID and status to existing bookings
const usedBookingIds = new Set();
bookings.forEach(booking => {
    // Generate a new ID if missing or duplicated
    if (!booking.bookingId || usedBookingIds.has(booking.bookingId) 
    ){
        booking.bookingId = generateBookingId();
    }    
        // Ensure the generated ID is unique
        while(usedBookingIds.has(booking.bookingId)){
            booking.bookingId = generateBookingId();
        }
        // Remember this ID
        usedBookingIds.add(booking.bookingId);

        // Add default status if missing
        if(!booking.status){
            booking.status = "Confirmed";
        }
    });
    // Save updated bookings
        localStorage.setItem("abrmsBookings",JSON.stringify(bookings));

    // Display booking records
    function displayBookings() {

        bookingTableBody.innerHTML = "";
        // Get search text
        const searchText = bookingSearch.value
        .trim()
        .toLowerCase();
    // Booking Search Event
    bookingSearch.addEventListener("input", function () {
    displayBookings();
    });

    // Filter booking records
    const filteredBookings = bookings.filter(booking => {

    return (
        String(booking.bookingId || "").toLowerCase().includes(searchText) ||

        String(booking.guestName || "").toLowerCase().includes(searchText) ||

        String(booking.guestPhone || "").includes(searchText)
    );

    });

        if (bookings.length === 0 || filteredBookings.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 10;
            cell.textContent = bookings.length === 0
            ? "No bookings available"
            : "No matching bookings found";

            row.appendChild(cell);
            bookingTableBody.appendChild(row);

            return;
        }

            filteredBookings.forEach(booking =>{
            const index = bookings.findIndex(
            item => item.bookingId === booking.bookingId);

            const row = document.createElement("tr");

            const values = [
                booking.bookingId,
                booking.guestName,
                booking.guestPhone,
                booking.bookingRoom,
                booking.checkIn,
                booking.checkOut,
                booking.guestCount,
                booking.bookingSource,
                booking.status

            ];

            values.forEach(value => {

                const cell = document.createElement("td");
                cell.textContent = value;

                row.appendChild(cell);

            });


// Create Action buttons
const actionCell = document.createElement("td");

// EDIT BUTTON
const editButton = document.createElement("button");
editButton.textContent = "Edit";
editButton.type = "button";
editButton.disabled =
    booking.status === "Cancelled" ||
    booking.status === "Checked-in" ||
    booking.status === "Checked-out";

editButton.addEventListener("click", function () {

    // Store selected booking ID
    editingBookingId = booking.bookingId;

    // Load existing booking details into form
    document.getElementById("guestName").value = booking.guestName;
    document.getElementById("guestPhone").value = booking.guestPhone;
    document.getElementById("bookingRoom").value = booking.bookingRoom;
    document.getElementById("checkIn").value = booking.checkIn;
    document.getElementById("checkOut").value = booking.checkOut;
    document.getElementById("guestCount").value = booking.guestCount;
    document.getElementById("bookingSource").value = booking.bookingSource;

    // Change form title and button text
    bookingFormTitle.textContent = "Edit Booking";
    saveBookingButton.textContent = "Update Booking";

    // Show Cancel Edit button
    cancelEditButton.style.display = "inline-block";

    // Scroll to booking form
    bookingForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

});

// CANCEL BUTTON
const cancelButton = document.createElement("button");
cancelButton.type = "button";

if (booking.status === "Cancelled") {

    cancelButton.textContent = "Cancelled";
    cancelButton.disabled = true;

} else {

    cancelButton.textContent = "Cancel";

    cancelButton.addEventListener("click", function () {

        const confirmCancel = confirm(
            "Are you sure you want to cancel this booking?"
        );

        if (confirmCancel) {

            bookings[index].status = "Cancelled";

            localStorage.setItem(
                "abrmsBookings",
                JSON.stringify(bookings)
            );

            // Booking Search Event
            bookingSearch.addEventListener("input", function () {
            displayBookings();

});

            alert("Booking cancelled successfully!");
        }
    });
}

// Add both buttons to action cell
actionCell.appendChild(editButton);
actionCell.appendChild(cancelButton);

// CHECK-IN BUTTON
if (booking.status === "Confirmed") {

    const checkInButton = document.createElement("button");
    checkInButton.textContent = "Check-in";
    checkInButton.type = "button";

    checkInButton.addEventListener("click", function () {

        const confirmCheckIn = confirm("Confirm guest check-in?");

        if (!confirmCheckIn) return;
        // Validate check-in date
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const bookingCheckInDate = new Date(booking.checkIn + "T00:00:00");
        if (today < bookingCheckInDate) {
        alert("Check-in is available from " + booking.checkIn);
        return;
        }

        // Find the selected room
        const roomCard = Array.from(rooms).find(room => {
            return room.querySelector("h3").textContent.trim()
                === booking.bookingRoom;
        });

        if (!roomCard) {
            alert("Room not found!");
            return;
        }

        // Check room availability
        if (roomCard.dataset.status !== "available") {
            alert("This room is not available for check-in!");
            return;
        }

        // Update room status
        updateRoom(roomCard, "occupied");

        // Update booking status
        bookings[index].status = "Checked-in";

        // Save booking
        localStorage.setItem(
            "abrmsBookings",
            JSON.stringify(bookings)
        );

        alert("Guest checked-in successfully!");

        displayBookings();
    });

    actionCell.appendChild(checkInButton);
}

// CHECK-OUT BUTTON

// CHECK-OUT BUTTON
if (booking.status === "Checked-in") {

    const checkOutButton = document.createElement("button");
    checkOutButton.textContent = "Check-out";
    checkOutButton.type = "button";

    checkOutButton.addEventListener("click", function () {

        const confirmCheckOut = confirm("Confirm guest check-out?");

        if (!confirmCheckOut) return;

        // Find guest room
        const roomCard = Array.from(rooms).find(room => {
            return room.querySelector("h3").textContent.trim()
                === booking.bookingRoom;
        });

        if (!roomCard) {
            alert("Room not found!");
            return;
        }

        // Update room status
        updateRoom(roomCard, "cleaning");

        // Update booking status
        bookings[index].status = "Checked-out";

        // Save booking
        localStorage.setItem(
            "abrmsBookings",
            JSON.stringify(bookings)
        );

        alert("Guest checked-out successfully!");

        displayBookings();
    });

    actionCell.appendChild(checkOutButton);
}
row.appendChild(actionCell);
bookingTableBody.appendChild(row);
}); // End bookings.forEach()

    } // End displayBookings()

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
        booking.status !== "Cancelled" &&

        // Ignore the booking currently being edited
        booking.bookingId !== editingBookingId &&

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


// Create booking data
const bookingData = {
    guestName: guestName,
    guestPhone: guestPhone,
    bookingRoom: bookingRoom,
    checkIn: checkIn,
    checkOut: checkOut,
    guestCount: guestCount,
    bookingSource: bookingSource
};

// Save or Update Booking
try {
if (editingBookingId !== null) {

    const bookingIndex = bookings.findIndex(
        booking => booking.bookingId === editingBookingId
    );

    if (bookingIndex === -1) {
        alert("Booking not found. Please refresh the page.");
        return;
    }

    // Update existing booking
    bookings[bookingIndex] = {
        ...bookings[bookingIndex],
        ...bookingData
    };

} else {

    // Create new booking
    const newBooking = {
        bookingId: generateBookingId(),
        ...bookingData,
        status: "Confirmed"
    };

    bookings.push(newBooking);
}

    // Save to LocalStorage
    localStorage.setItem(
        "abrmsBookings",
        JSON.stringify(bookings)
    );

} catch (error) {

    alert("Unable to save booking. Please try again.");
    return;
}

// Reset editing mode
const wasEditing = editingBookingId !== null;

editingBookingId = null;

// Reset form
bookingForm.reset();

bookingFormTitle.textContent = "New Guest Booking";
saveBookingButton.textContent = "Save Booking";
cancelEditButton.style.display = "none";

// Refresh booking table
displayBookings();

// Success message
if (wasEditing) {
    alert("Booking updated successfully!");
} else {
    alert("Guest booking saved successfully!");
}
}); // End bookingForm submit event

cancelEditButton.addEventListener("click", function() {
editingBookingId = null;

    bookingForm.reset();

    bookingFormTitle.textContent = "New Guest Booking";

    saveBookingButton.textContent = "Save Booking";

    cancelEditButton.style.display = "none";

});
// Booking Search Event
bookingSearch.addEventListener("input", function () {
    displayBookings();
});

// Display existing bookings when page loads
displayBookings();

// Initial dashboard calculation
updateSummary();

}); // End DOMContentLoaded