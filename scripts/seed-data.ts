import { destinations as routes } from "./routes-data";
import { unsplash } from "../lib/settings-defaults";

/**
 * SAMPLE DATA for development. Prices, distances and vehicles are placeholders:
 * replace them in the admin panel before going live.
 */
const img = (id: string) => unsplash(id, 1200);

export const BASE_CITY = "Patiala";

export const vehicles = [
  { name: "Compact hatchback", category: "Hatchback", image: "/cars/wagonr.webp", description: "Easy to park and easy on the budget, for one or two people in town.", passengers: 4, luggage: 1, fuelType: "Petrol", startingPrice: 900, isFeatured: false },
  { name: "Comfort sedan", category: "Sedan", image: "/cars/dzire.webp", description: "A smooth, quiet choice for airport runs and highway drives.", passengers: 4, luggage: 3, fuelType: "Petrol", startingPrice: 1200, isFeatured: true },
  { name: "Family SUV", category: "SUV", image: "/cars/xuv500.webp", description: "Higher seating and more grip for hill roads.", passengers: 6, luggage: 4, fuelType: "Diesel", startingPrice: 1800, isFeatured: true },
  { name: "Seven-seat MUV", category: "MUV", image: "/cars/innova-crysta.webp", description: "Three rows, so the whole family travels together.", passengers: 7, luggage: 4, fuelType: "Diesel", startingPrice: 2000, isFeatured: true },
  { name: "Executive sedan", category: "Luxury", image: "/cars/mercedes-e-class.webp", description: "For weddings, guests and important meetings.", passengers: 4, luggage: 3, fuelType: "Petrol", startingPrice: 4500, isFeatured: false },
  { name: "Group coach", category: "Tempo Traveller", image: "/cars/force-traveller.webp", description: "One vehicle for the whole group, with room for the bags.", passengers: 16, luggage: 14, fuelType: "Diesel", startingPrice: 5000, isFeatured: false },
].map((v, order) => ({ ...v, order, ac: true }));

export const destinations = routes((km) => 100 + 11 * km);

export const services = [
  { title: "Local Taxi Service", icon: "car", tripType: "local_rental", startingPrice: 1200, image: "/cars/dzire-rear.webp", description: "A car and driver by the hour for errands, visits and meetings around the city." },
  { title: "Outstation Taxi", icon: "route", tripType: "round_trip", startingPrice: 3500, image: "/cars/himalayan-road.webp", description: "Travel between cities at your own pace, with stops wherever you like." },
  { title: "Airport Transfers", icon: "plane", tripType: "one_way", startingPrice: 900, image: img("1436491865332-7a61a109cc05"), description: "Pickups and drops planned around your flight, at any hour." },
  { title: "One-Way Taxi", icon: "arrow", tripType: "one_way", startingPrice: 1200, image: "/cars/dzire-open-road.webp", description: "Going but not coming back? Book the single journey." },
  { title: "Round-Trip Taxi", icon: "repeat", tripType: "round_trip", startingPrice: 3500, image: "/cars/innova-crysta-rear.webp", description: "The same car there and back, for a day or several." },
  { title: "Full-Day Taxi Rental", icon: "clock", tripType: "local_rental", startingPrice: 2000, image: "/cars/innova-crysta-side.webp", description: "Eight hours with a car on call, for weddings, shopping or work." },
  { title: "Sightseeing Tours", icon: "camera", tripType: "local_rental", startingPrice: 2000, image: img("1587474260584-136574528ed5"), description: "See the monuments and viewpoints without arranging a ride between each one." },
  { title: "Customized Travel Packages", icon: "map", tripType: "round_trip", isEnquiry: true, startingPrice: null, image: img("1488646953014-85cb44e25828"), description: "Tell us the places, days and people. We put the whole plan together." },
].map((s, order) => ({ ...s, order }));

// Clearly marked as samples, and hidden from visitors.
export const testimonials = [
  { name: "Sample customer 1", location: "Sample city", message: "This is a sample review. Replace it with feedback from a real customer in Reviews.", rating: 5 },
  { name: "Sample customer 2", location: "Sample city", message: "This is a sample review. Two or three sentences about one particular trip work best here.", rating: 5 },
  { name: "Sample customer 3", location: "Sample city", message: "This is a sample review. You can hide this whole section in Settings, Website.", rating: 4 },
].map((t, order) => ({ ...t, order, isActive: false }));

export const faqs = [
  { question: "Do I need an account to book?", answer: "No. Fill in the booking form and you get a booking ID straight away." },
  { question: "Is my booking confirmed immediately?", answer: "Not immediately. Every request is checked by our team first, and we contact you on your mobile number to confirm." },
  { question: "Is the fare I see final?", answer: "It is an estimate from our current rates. Tolls, parking and state taxes may be extra, and our team confirms the final fare with you before the trip." },
  { question: "How do I change or cancel a booking?", answer: "Contact us with your booking ID as early as you can and we will help." },
  { question: "Can I book for someone else?", answer: "Yes. Enter the passenger's name and mobile number, and add your own number under additional requirements." },
].map((f, order) => ({ ...f, order }));

const kmRates: [string, number, number][] = [["Hatchback", 11, 10], ["Sedan", 13, 12], ["SUV", 17, 15], ["MUV", 19, 17], ["Luxury", 45, 40], ["Tempo Traveller", 28, 25]];
const rentals: [string, number, number, number][] = [["Hatchback", 1200, 2000, 120], ["Sedan", 1400, 2300, 140], ["SUV", 1900, 3200, 180], ["MUV", 2100, 3500, 200], ["Luxury", 5000, 9000, 700], ["Tempo Traveller", 4000, 6500, 400]];

export const pricing = (destinationId: (name: string) => unknown) => [
  { name: "Base fare", type: "base_fare", amount: 100, tripType: "one_way" },
  ...kmRates.flatMap(([c, one, round]) => [
    { name: `${c} one-way rate`, type: "per_km", vehicleCategory: c, tripType: "one_way", amount: one },
    { name: `${c} round-trip rate`, type: "per_km", vehicleCategory: c, tripType: "round_trip", amount: round },
    { name: `${c} extra km (local)`, type: "per_km", vehicleCategory: c, tripType: "local_rental", amount: one },
  ]),
  { name: "Minimum booking", type: "minimum_charge", amount: 600 },
  { name: "Minimum running per day", type: "min_km_per_day", amount: 250, tripType: "round_trip" },
  { name: "Driver allowance", type: "driver_allowance", amount: 300, tripType: "round_trip" },
  { name: "Night charge", type: "night_charge", amount: 250 },
  { name: "Waiting charge", type: "waiting_charge", amount: 100 },
  ...rentals.flatMap(([c, four, eight, hour]) => [
    { name: `${c} half day`, type: "local_rental", vehicleCategory: c, tripType: "local_rental", amount: four, includedHours: 4, includedKm: 40 },
    { name: `${c} full day`, type: "local_rental", vehicleCategory: c, tripType: "local_rental", amount: eight, includedHours: 8, includedKm: 80 },
    { name: `${c} extra hour`, type: "extra_hour", vehicleCategory: c, tripType: "local_rental", amount: hour },
  ]),
  { name: "Patiala to Delhi, sedan one way", type: "fixed_destination", vehicleCategory: "Sedan", tripType: "one_way", destination: destinationId("Delhi"), fromCity: BASE_CITY, amount: 3500 },
  { name: "Tax", type: "extra_charge", mode: "percent", amount: 5, isActive: false },
];

export const posts = [
  {
    title: "How to plan a comfortable road trip from Patiala to the hills", slug: "plan-a-comfortable-road-trip-to-the-hills", category: "Travel tips", keyword: "road trip from Patiala", image: img("1464822759023-fed622ff2c3b"),
    excerpt: "Planning a road trip from Patiala to the hills? Start early, pack light and leave room for stops. Here is how to make a long mountain drive easier.",
    content: `A road trip from Patiala to the mountains takes longer than the map suggests. Roads narrow, traffic bunches up and the views ask for a stop. Planning for that makes the day far more relaxed.

This guide covers where to go, what to pack and when to leave on a road trip from Patiala.

## Pick the right destination

For a first road trip from Patiala with children or older relatives, choose somewhere close, such as [Kasauli](/patiala-to-kasauli-taxi) or [Shimla](/patiala-to-shimla-taxi). You arrive with energy left for an evening walk.

With three days or more, a road trip from Patiala to [Manali](/patiala-to-manali-taxi) or [Dharamshala](/patiala-to-dharamshala-taxi) is worth the longer drive. Keep at least two nights there, so that you are not back in the car the next morning.

## Before you leave

- **Start early.** You avoid city traffic and reach the winding roads in daylight.
- **Choose the right vehicle.** Four adults with luggage are happier in an SUV than a small car.
- **Check the weather and road news** the evening before, especially in the monsoon and in winter.
- **Book your stay first.** Hill towns fill up at weekends, and a late search for a room can spoil a good road trip from Patiala.

## What to pack

A road trip from Patiala starts in the warmth of the plains and can end in cold wind. Keep one warm layer for each person inside the car, not at the bottom of a suitcase. Add water, some snacks, a phone charger and any regular medicines.

## On the way

1. Stop every two hours, even for five minutes.
2. Sit in front, or look at the horizon, if you feel unwell on bends.
3. Eat light before the climb and save the big meal for later.
4. Carry some cash for tolls, parking and small tea stalls.

> Tell us about stops you would like to make when you book, so there is time for them.

## When to go

March to June is the easiest season for a road trip from Patiala to the hills. December to February brings snow to higher places, along with slower roads. In the monsoon, leave spare time in case of rain.

## Should you drive or take a taxi?

Driving yourself gives you freedom, but the person at the wheel sees little of the view. On a road trip from Patiala with a driver, everybody can rest, and nobody has to handle hill bends after dark.

If you want the same car for sightseeing, book a round trip. If you plan to stay for a week, two one-way bookings may suit you better. Our guide to [one way, round trip and local rental](/patiala-travel-blog/one-way-round-trip-or-local-rental) explains the difference.

## Ready to go?

Compare [routes and fares](/outstation-taxi-from-patiala) for your next road trip from Patiala, or [book your ride](/patiala-taxi-booking) and see the estimate in a few minutes.`,
  },
  {
    title: "One way taxi, round trip or local rental: which should you book?", slug: "one-way-round-trip-or-local-rental", category: "Booking help", keyword: "one way taxi", image: "/cars/dzire-side.webp",
    excerpt: "When is a one way taxi the better choice, and when does a round trip or local rental cost less? A quick guide to picking the trip type that suits your plan.",
    content: `The right trip type depends on one question: does the car need to wait for you? If it does not, a one way taxi is usually the simplest choice. If it does, look at a round trip or a local rental.

## When a one way taxi makes sense

Choose a one way taxi when you are not coming back, or not for a while. The fare is based on the distance to your drop location.

It works well for:

- airport and railway station drops
- moving to another city for work or study
- holidays of a week or more, where the car would stand idle
- trips where you return by train, bus or flight

You can book a second one way taxi for the return when your dates are fixed.

## When a round trip is better

A round trip is best when you return within a few days and want the same car with you throughout. The fare covers the distance both ways, and may include a daily minimum and a driver allowance.

Compare it with the price of a one way taxi in each direction. For a same-day return, or a trip with sightseeing on the way, the round trip often saves effort because the car is always there.

## When to book a local rental

A local rental is made for a day of errands, meetings or sightseeing. You book by the hour, with a set number of kilometres included. If you go beyond them, the extra hours and kilometres are added at the rates shown in your estimate.

## An example

Think of a family going from [Patiala to Delhi](/patiala-to-delhi-taxi). For a flight abroad, a one way taxi is enough. For a wedding with two nights in the city, a round trip keeps the car close by. For a day of shopping in Patiala before the trip, a local rental does the job.

## What can change the fare

Whether you book a one way taxi or a round trip, the same things affect the price:

1. The distance and the type of vehicle.
2. A pickup late at night, which can add a night charge.
3. Tolls, parking and state taxes, which may be extra.

> The booking form shows each part of the estimate, so you can switch between trip types and compare.

## Quick answer

Take a one way taxi if you are staying on, a round trip if you are coming back soon, and a local rental if you are not leaving town.

Still not sure? [Ask us](/contact-taxi-in-patiala) and we will suggest the better option, or [open the booking form](/patiala-taxi-booking) to check the fare for a one way taxi now.`,
  },
];
