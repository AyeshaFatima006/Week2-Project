// 1. Mobile Menu
const menuBtn = document.getElementById('menubtn');
const navLinks = document.getElementById('nav-links');

if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
        const isExpanded = navLinks.classList.toggle('active');
        menuBtn.setAttribute('aria-expanded', String(isExpanded));
    });
}

// 2. Book Now
const bookBtn = document.getElementById('bookBtn');
if(bookBtn){
    bookBtn.addEventListener('click', () => {
        alert("Thanks for choosing FlyGo! Booking feature coming soon.");
    });
}

// 3. Plan Your Trip - scroll
const planBtn = document.querySelector('.hero-content button');
const placeSection = document.querySelector('.place');

if(planBtn && placeSection){
    planBtn.addEventListener('click', () => {
        placeSection.scrollIntoView({ behavior: 'smooth' });
    });
}

// 4. Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if(window.scrollY > 50){
        navbar.style.background = "rgba(255,255,255,0.98)";
    } else {
        navbar.style.background = "rgba(255,255,255,0.9)";
    }
});

// 5. Load Trips from MongoDB
const tripsContainer = document.getElementById('trips-container');


async function loadTrips() {
    try {
        const response = await fetch('http://localhost:3000/trips');

        if (!response.ok) {
            throw new Error('Failed to load trips');
        }

        const trips = await response.json();

        tripsContainer.innerHTML = '';

        if (trips.length === 0) {
            tripsContainer.textContent = 'No trips available yet.';
            return;
        }

        trips.forEach((trip) => {
            const card = document.createElement('div');
            card.className = 'card';

            const title = document.createElement('h4');
            title.textContent = trip.title;

            const location = document.createElement('p');
            location.textContent = trip.location;

            const price = document.createElement('p');
            price.textContent = `Price: Rs ${trip.price}`;

            const duration = document.createElement('p');
            duration.textContent = `Duration: ${trip.duration || 'Not specified'}`;

            // Edit Button
            const editBtn = document.createElement('button');
            editBtn.textContent = 'Edit';

            editBtn.addEventListener('click', async () => {
                const newTitle = prompt('Enter new trip title:', trip.title);
                if (newTitle === null || !newTitle.trim()) return;

                const newLocation = prompt('Enter new location:', trip.location);
                if (newLocation === null || !newLocation.trim()) return;

                const newPrice = prompt('Enter new price:', trip.price);
                if (newPrice === null || newPrice.trim() === '' ||
                    !Number.isFinite(Number(newPrice)) || Number(newPrice) < 0) {
                    alert('Please enter a valid price.');
                    return;
                }

                try {
                    const response = await fetch(
                        `http://localhost:3000/trips/${trip._id}`,
                        {
                            method: 'PUT',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                title: newTitle.trim(),
                                location: newLocation.trim(),
                                description: trip.description,
                                price: Number(newPrice),
                                duration: trip.duration
                            })
                        }
                    );

                    const result = await response.json();

                    if (!response.ok) {
                        throw new Error(result.message || 'Update failed');
                    }

                    alert('Trip updated successfully!');
                    await loadTrips();

                } catch (error) {
                    alert(error.message);
                }
            });

            // Delete Button
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';

            deleteBtn.addEventListener('click', async () => {
                if (!confirm('Are you sure you want to delete this trip?')) {
                    return;
                }

                try {
                    const response = await fetch(
                        `http://localhost:3000/trips/${trip._id}`,
                        { method: 'DELETE' }
                    );

                    const result = await response.json();

                    if (!response.ok) {
                        throw new Error(result.message || 'Delete failed');
                    }

                    alert('Trip deleted successfully!');
                    await loadTrips();

                } catch (error) {
                    alert(error.message);
                }
            });

            card.append(
                title,
                location,
                price,
                duration,
                editBtn,
                deleteBtn
            );

            tripsContainer.appendChild(card);
        });

    } catch (error) {
        console.error('Error:', error);
        tripsContainer.textContent = 'Unable to load trips. Please try again.';
    }
}


if (tripsContainer) {
    loadTrips();
}

// 6. Add New Trip to MongoDB
const tripForm = document.getElementById('trip-form');
const formMessage = document.getElementById('form-message');

if (tripForm) {
    tripForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const newTrip = {
            title: document.getElementById('trip-title').value,
            location: document.getElementById('trip-location').value,
            description: document.getElementById('trip-description').value,
            price: Number(document.getElementById('trip-price').value),
            duration: document.getElementById('trip-duration').value
        };

        try {
            const response = await fetch('http://localhost:3000/trips', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newTrip)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Unable to add trip');
            }

            formMessage.textContent = 'Trip added successfully!';

            tripForm.reset();

            await loadTrips();

        } catch (error) {
            console.error('Error:', error);
            formMessage.textContent = error.message;
        }
    });
}
