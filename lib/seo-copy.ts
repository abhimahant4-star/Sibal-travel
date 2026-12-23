import type { Destination, SiteSettings } from "./types";
import { formatINR } from "./utils";

export type Question = { question: string; answer: string };
/** The search text of one page. `keyword` is the phrase that page is meant to rank for. */
export type Guide = { keyword: string; title: string; intro: string; sections: { title: string; text: string }[]; faqs: Question[] };
export type RouteFare = { category: string; total: number; seats: number };

export const cityOf = (s: SiteSettings) => s.booking.baseCity || "Patiala";
export const routeKeyword = (city: string, name: string) => `${city} to ${name} taxi`;
export const countPhrase = (text: string, phrase: string) =>
  phrase.trim() ? text.toLowerCase().replace(/\s+/g, " ").split(phrase.trim().toLowerCase().replace(/\s+/g, " ")).length - 1 : 0;

const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] ?? "");
const byDistance = (all: Destination[]) => all.filter((d) => d.distanceKm).sort((a, b) => a.distanceKm! - b.distanceKm!);
function range(all: Destination[]) {
  const near = byDistance(all);
  return near.length > 1 ? `from ${near[0].name} at about ${near[0].distanceKm} km to ${near.at(-1)!.name} at about ${near.at(-1)!.distanceKm} km` : "";
}
const names = (all: Destination[], n: number) => list(all.slice(0, n).map((d) => d.name));

export function homeGuide(s: SiteSettings, routes: Destination[]): Guide {
  const c = cityOf(s), k = `${c} taxi`;
  return {
    keyword: k,
    title: `Planning a ${k} trip`,
    intro: `A good ${k} is easy to judge: the price is clear before you travel, the car suits your group, and somebody answers when plans change. ${s.company.name} works that way for short city rides and for long drives to ${names(routes, 4)}.`,
    sections: [
      { title: `What a ${k} costs`, text: `Most fares depend on distance, the type of car and whether you need the car to come back. Type your trip into the booking form and each part of the ${k} fare is listed separately. Tolls, parking and state taxes may be extra, and our team confirms the final amount with you.` },
      { title: "One way, round trip or by the hour", text: `Take a one-way ${k} when you are not coming back soon, such as for an airport or railway station drop. Choose a round trip to keep the same car for the whole journey. For shopping, hospital visits or a wedding in town, book a local rental by the hour.` },
      { title: "Leaving at the right time", text: `For the hills, set off early so the winding roads come in daylight. For a flight, tell us the terminal and departure time when you book your ${k}, and leave a margin for traffic near the city.` },
      { title: "Choosing the car", text: `Two people with light bags are fine in a hatchback. Four adults with suitcases are happier in a sedan or SUV, and larger families can take an MUV or a tempo traveller. The seats and luggage space of every ${k} are shown on our fleet page.` },
    ],
    faqs: [],
  };
}

export function aboutGuide(s: SiteSettings, routes: Destination[]): Guide {
  const c = cityOf(s), k = `taxi company in ${c}`, r = range(routes);
  return {
    keyword: k,
    title: `What to expect from a ${k}`,
    intro: `People call a ${k} for very different reasons: an early flight, a hospital visit, a wedding, or a few days in the hills. Each one needs its own car, route and timing, so we start by asking about the trip.`,
    sections: [
      { title: "Questions worth asking", text: `Before you book any ${k}, ask what the fare includes, which type of vehicle will come and who to contact if the plan changes. We put the answers in front of you: an itemised estimate, a choice of vehicle type and a booking ID to quote.` },
      { title: "Local rides and long routes", text: `As a ${k}, we begin most of our trips here.${r ? ` Our website lists ${routes.length} routes, ${r}.` : ""} If your destination is not on the list, send us an enquiry and we will work out a price.` },
      { title: "How we confirm a trip", text: `Some websites confirm a booking automatically. We are a ${k} where a person reads each request first, checks the date, the route and the car, and then contacts you on your mobile number.` },
      { title: "Families, guests and groups", text: `If you need several cars for an event, or one large vehicle for a group, tell us the number of people and bags. It helps a ${k} suggest the right mix of vehicles.` },
    ],
    faqs: [
      { question: `Is ${s.company.name} a ${k}?`, answer: `Yes. ${s.company.name} is a ${k}, and our routes, fares and drive times are worked out from here.` },
      { question: "Do you only take trips that start here?", answer: `Most trips start in ${c}, but you can enter another pickup point in the booking form. We will check it and confirm the fare with you.` },
      { question: `How do I contact your ${k}?`, answer: "Yes. Use the contact page to send your question, and we will get back to you before you book anything." },
    ],
  };
}

export function servicesGuide(s: SiteSettings, routes: Destination[]): Guide {
  const c = cityOf(s), k = `taxi service in ${c}`;
  return {
    keyword: k,
    title: `Which ${k} do you need?`,
    intro: `The right ${k} depends on two things: how far you are going, and whether the car should wait for you. Here is a quick way to decide.`,
    sections: [
      { title: "Around town", text: `For errands, meetings and visits, a local ${k} is booked by the hour with a set number of kilometres included. The car and driver stay with you, so there is no need to arrange a new ride at every stop.` },
      { title: "To the airport or station", text: `An airport ${k} is planned around your flight. Give us the terminal and departure time for a drop, or the flight number for a pickup, and add it to the notes when you book.` },
      { title: "Between cities", text: `Our outstation ${k} covers ${names(routes, 5)} and many other places. Book one way if you are staying on, or a round trip if you want the same car for the return.` },
      { title: "Weddings, sightseeing and packages", text: `A full-day ${k} suits weddings and sightseeing. For a trip of several days, send us the places, dates and number of people, and we will put the plan and the price together.` },
    ],
    faqs: [
      { question: `How do I book a ${k}?`, answer: "Open the booking page, enter the pickup, drop, date and time, and pick a vehicle type. You see the fare estimate, then send the request. We contact you to confirm." },
      { question: `Is an outstation ${k} charged both ways?`, answer: "A one-way trip is priced for the single journey. A round trip covers the distance both ways and may include a daily minimum and a driver allowance." },
      { question: `Can I hire a ${k} for a full day?`, answer: "Yes. Choose Local Rental and the number of hours. The estimate shows the hours and kilometres included, and the rate if you go beyond them." },
    ],
  };
}

export function fleetGuide(s: SiteSettings): Guide {
  const c = cityOf(s), k = `car rental in ${c}`;
  return {
    keyword: k,
    title: `Choosing a ${k}`,
    intro: `Every ${k} on this page comes with a driver, so you can rest, work or enjoy the view. Start with the number of people, then think about bags and the road.`,
    sections: [
      { title: "For one to four people", text: `A hatchback is the lowest-cost ${k} and is easy to park in busy markets. A sedan has more boot space and a smoother ride, which makes it a good choice for airport runs and highways.` },
      { title: "For families", text: `An SUV or MUV has three rows or extra height, useful for hill roads and long days. If you are comparing a ${k} for five or more people, count suitcases as well as seats.` },
      { title: "For groups and events", text: `A tempo traveller keeps the whole group in one vehicle. For weddings and guests, a luxury ${k} can be booked by the hour or for the full day.` },
      { title: "What the price includes", text: `The starting price on each card is a guide. For the actual ${k} estimate, enter your trip in the booking form: it adds up distance, trip type and any night charge. Tolls, parking and state taxes may be extra.` },
    ],
    faqs: [
      { question: `Do you offer self-drive ${k}?`, answer: `No. Our ${k} is always with a driver.` },
      { question: "Will I get the exact car in the photo?", answer: "Photos show the type of vehicle. If you need a particular model, write it in the notes and we will tell you whether it is available." },
      { question: `Which ${k} is best for the hills?`, answer: "An SUV or MUV is more comfortable for hill roads, especially with four or more people and luggage. A sedan is fine for smaller groups on main routes." },
    ],
  };
}

export function routesGuide(s: SiteSettings, routes: Destination[]): Guide {
  const c = cityOf(s), k = `taxi from ${c}`, near = byDistance(routes);
  const upTo = (max: number, min = 0) => near.filter((d) => d.distanceKm! > min && d.distanceKm! <= max).map((d) => d.name);
  const short = upTo(200), mid = upTo(300, 200), far = upTo(Infinity, 300);
  return {
    keyword: k,
    title: `How to plan a ${k}`,
    intro: `Every route here is priced for a ${k}, with the distance, a realistic drive time and the places worth stopping for. Distances are one way and by road.`,
    sections: [
      ...(short.length ? [{ title: "Close enough for a day trip", text: `A ${k} to ${list(short)} can be a day out if you start early. Book a round trip so that the same car waits and brings you home.` }] : []),
      ...(mid.length ? [{ title: "Good for a weekend", text: `Taking a ${k} to ${list(mid)} uses up a good part of the day, so one or two nights there make the drive worthwhile.` }] : []),
      ...(far.length ? [{ title: "Longer journeys", text: `For ${list(far)}, plan a full day on the road. Choose a roomier car, start at first light and allow time for meals and rest.` }] : []),
      { title: "What changes the fare", text: `The price of a ${k} depends on the distance, the vehicle and the trip type. A pickup late at night can add a night charge. Tolls, parking and state taxes may be extra, and we confirm the final fare before you travel.` },
      { title: "A place that is not listed", text: `You can book a ${k} to other towns too. Enter the drop location in the booking form, and if there is no instant price our team will send you one.` },
    ],
    faqs: [
      { question: `How do I book an outstation ${k}?`, answer: "Choose your route, check the fare for each type of car and press Book online. Fill in the date and time, send the request, and we will contact you to confirm." },
      { question: `Can I stop on the way during a ${k}?`, answer: "Yes. Tell us about the stops when you book, so there is time for them. A long detour can change the fare." },
      { question: "Are the fares on this page final?", answer: s.booking.fareNote },
    ],
  };
}

export function routeGuide(s: SiteSettings, d: Destination, fares: RouteFare[]): Guide {
  const c = cityOf(s), k = routeKeyword(c, d.name), low = fares.length ? fares.reduce((a, b) => (b.total < a.total ? b : a)) : null;
  const big = fares.filter((f) => f.seats > 4).map((f) => f.category);
  const sights = list(d.places.slice(0, 3).map((p) => p.name));
  const hills = /himachal|uttarakhand|jammu|kashmir/i.test(d.region);
  return {
    keyword: k,
    title: `${k} guide`,
    intro: `${d.distanceKm ? `The road distance is about ${d.distanceKm} km one way${d.travelTime ? `, and the drive usually takes ${d.travelTime}` : ""}. ` : ""}Here is what to know before you book a ${k}.`,
    sections: [
      { title: "Fare and what it covers", text: `${low ? `A one-way ${k} starts at about ${formatINR(low.total)} in a ${low.category.toLowerCase()}. ` : `Send us your dates and we will quote for your ${k}. `}The estimate is based on distance and vehicle type. Tolls, parking and state taxes may be extra.` },
      { title: "One way or round trip", text: `Book a one-way ${k} if you are staying in ${d.name} or returning by another route. Choose a round trip to keep the same car with you${sights ? `, which is handy for seeing ${sights}` : ""}.` },
      { title: "Picking the right car", text: `${hills ? "The last part of this drive is on hill roads, so space and comfort matter. " : "Much of this drive is on main roads, so a sedan is comfortable for up to four people. "}${big.length ? `For a larger family or more luggage, take the ${k} in one of these: ${list(big)}.` : `Tell us how many people and bags you have when you book your ${k}.`}` },
      { title: "When to leave", text: `${hills ? "Start early to reach the hills in daylight, and check the weather in the monsoon and in winter." : "An early start avoids the busiest traffic at both ends."}${d.bestTime ? ` The best time to visit ${d.name} is ${d.bestTime}.` : ""} You can choose any pickup time for your ${k}, though a night pickup may add a charge.` },
    ],
    faqs: [
      { question: `How much does a ${k} cost?`, answer: low ? `One-way estimates now are: ${fares.map((f) => `${f.category} ${formatINR(f.total)}`).join(", ")}. ${s.booking.fareNote}` : "Send us your travel date and group size, and we will reply with a price." },
      ...(d.travelTime ? [{ question: `How long does a ${k} take?`, answer: `Usually ${d.travelTime} for about ${d.distanceKm} km, with short stops. Traffic and weather can make it longer.` }] : []),
      { question: `Can I book a return from ${d.name} to ${c}?`, answer: `Yes. Choose Round Trip in the booking form and add your return date. The same car can stay with you, or you can book ${d.name} to ${c} as a separate one-way trip.` },
      ...(sights ? [{ question: `Can the driver take me sightseeing in ${d.name}?`, answer: `Yes. Book a round trip and list the places you want to see, such as ${sights}, so we can plan enough time.` }] : []),
    ],
  };
}

export function blogGuide(s: SiteSettings, routes: Destination[]): Guide {
  const c = cityOf(s), k = `road trips from ${c}`;
  return {
    keyword: k,
    title: `Ideas for ${k}`,
    intro: `This is where we collect what we know about ${k}: when to leave, which car to take and what to see at the other end.`,
    sections: [
      { title: "To the mountains", text: `Many ${k} head north to the hills. Snow draws people in winter and cool air in summer. Weekends are busy, so a midweek start gives you quieter roads and easier parking.` },
      { title: "Temples and rivers", text: `Many families plan ${k} around a visit to a gurdwara, a temple or the Ganga. Leave the evening free, as that is often the best part of the day at these places.` },
      { title: "Cities and monuments", text: `Forts, museums and markets suit the cooler months. For ${k} to big cities, check closing days before you go, because several monuments shut for one day each week.` },
      { title: "Before you set off", text: `Good ${k} need very little: an early start, water, a light jacket and a rough idea of your stops.${routes.length ? ` Our route pages have distances, drive times and fares for ${names(routes, 5)} and more.` : ""}` },
    ],
    faqs: [
      { question: `What are the best short ${k}?`, answer: `Look for places within about 200 km${byDistance(routes).length ? `, such as ${list(byDistance(routes).filter((d) => d.distanceKm! <= 200).map((d) => d.name))}` : ""}. They leave you time to enjoy the day.` },
      { question: `Can I book a car with a driver for ${k}?`, answer: "Yes. Pick your route, choose a vehicle and send a request. For a trip with several stops, contact us and we will plan it with you." },
      { question: `When is the best season for ${k}?`, answer: "October to March is comfortable for cities and plains. March to June suits the hills, and December to February is the time for snow." },
    ],
  };
}

export function reviewsGuide(s: SiteSettings): Guide {
  const n = s.company.name, k = `${n} reviews`, c = cityOf(s);
  return {
    keyword: k,
    title: `How ${k} work`,
    intro: `${k} are written by travellers through the form on this page. We ask for a name, a rating and a few words about the trip. Read recent ${k} before you book, and add your own afterwards.`,
    sections: [
      { title: "Checked before they appear", text: `Our team looks at new ${k} before they are published, to keep out spam and private details. That is why yours may not show up straight away.` },
      { title: "What makes a review useful", text: `The most helpful ${k} mention the route, the type of car and how the timing went. A line about a drive from ${c} to the hills tells the next traveller more than a rating alone.` },
      { title: "Adding a photo", text: `You can add a picture to your review. ${k} with a face or a view from the trip are easier for other people to relate to. The photo is optional.` },
      { title: "If something went wrong", text: `Please tell us directly as well, with your booking ID, so that we can look into it. ${k} help other people choose, and your message helps us fix the problem.` },
    ],
    faqs: [
      { question: `Who can write ${k}?`, answer: "Anyone who has travelled with us. You do not need an account." },
      { question: `Is my phone number shown in ${k}?`, answer: "No. If you give a phone number, only our team can see it." },
    ],
  };
}

export function contactGuide(s: SiteSettings, routes: Destination[]): Guide {
  const c = cityOf(s), k = `taxi in ${c}`;
  return {
    keyword: k,
    title: `Need a ${k}?`,
    intro: `If you know your date and destination, the quickest way to get a ${k} is the booking form, which shows a fare estimate at once. For anything else, write to us here and ask about a ${k} for your dates.`,
    sections: [
      { title: "What to include in your message", text: `Tell us the pickup point, the drop, the date and time, and how many people and bags you have. With those details we can suggest a ${k} and a price in one reply.` },
      { title: "Airport and early morning trips", text: `Looking for a ${k} before sunrise? Send your request the day before if you can, with the flight or train time, so that the pickup can be planned properly.` },
      { title: "Weddings and group travel", text: `For an event you may need more than one ${k}. Share the venue, the timings and the number of guests, and we will work out the vehicles.` },
      { title: "Going out of town", text: `The same team that arranges a local ${k} also plans trips to ${names(routes, 4)}. Ask about routes, stops and the best time to leave.` },
    ],
    faqs: [
      { question: `How early should I book a ${k}?`, answer: `Online requests need at least ${s.booking.minAdvanceHours} hours' notice. For weekends, holidays and long trips, earlier is better.` },
      { question: `Can I change my ${k} booking?`, answer: "Yes. Contact us with your booking ID as early as you can and we will help." },
      { question: `Do I pay when I request a ${k}?`, answer: "No payment is taken on this website. You send a request, and we contact you to confirm the trip and the fare." },
    ],
  };
}

export function bookingGuide(s: SiteSettings, routes: Destination[]): Guide {
  const c = cityOf(s), k = `taxi booking in ${c}`;
  return {
    keyword: k,
    title: `How ${k} works`,
    intro: `Online ${k} takes a few minutes and does not need an account. You see the estimate first and decide after that. If you would rather have help with your ${k}, contact our team.`,
    sections: [
      { title: "1. Enter the trip", text: `Start your ${k} with the pickup, drop, date and time. Popular places such as ${names(routes, 4)} are suggested as you type.` },
      { title: "2. Pick a vehicle", text: `Choose by seats and price. The ${k} form shows only the vehicle types that are available, so you will not pick one we cannot send.` },
      { title: "3. Check the fare", text: `Each part of the estimate is listed. A ${k} for a round trip also shows the driver allowance and any daily minimum distance.` },
      { title: "4. Send and wait for our call", text: `You get a booking ID straight away, but the ${k} is only confirmed after our team has checked it and contacted you.` },
    ],
    faqs: [
      { question: `Is online ${k} confirmed instantly?`, answer: "No. You get a booking ID at once, and our team then contacts you to confirm the car and the fare." },
      { question: `How far ahead can I make a ${k}?`, answer: `From ${s.booking.minAdvanceHours} hours to ${s.booking.maxAdvanceDays} days before the pickup.` },
      { question: `Do I need to pay for ${k} online?`, answer: "No payment is taken on this website." },
    ],
  };
}
