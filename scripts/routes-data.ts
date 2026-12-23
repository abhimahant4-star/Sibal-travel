import photos from "./route-images.json";

/**
 * Taxi routes from Patiala. Distances are road distances from OpenStreetMap routing, rounded;
 * drive times allow for traffic and short stops. Check both against your own trips.
 * Photos are from Wikimedia Commons and must keep their credits.
 */
type Row = [name: string, text: string, photo?: string];
type Route = { name: string; region: string; km: number; time: string; best: string; photo: string; summary: string; description: string; places: Row[] };
const library = photos as Record<string, { src: string; credit: string }>;
const pic = (key?: string) => {
  if (!key) return { image: "", credit: "" };
  if (!library[key]) throw new Error(`No photo saved for ${key}`);
  return { image: library[key].src, credit: library[key].credit };
};

const routes: Route[] = [
  {
    name: "Delhi", region: "Delhi NCR", km: 270, time: "4.5 to 5.5 hours", best: "October to March", photo: "India Gate",
    summary: "Airport runs, business trips and a capital full of monuments.",
    description: "Patiala to Delhi is a highway drive for most of the way, usually through Rajpura and Ambala. It suits airport drops, meetings, hospital visits and family trips alike.\n\nTraffic at the edge of the city is the part to plan for. If you have a flight, tell us your terminal and departure time, and leave a comfortable margin.",
    places: [
      ["India Gate", "The great war memorial at the heart of the city, at its best in the evening when the lights come on.", "India Gate"],
      ["Red Fort", "The Mughal palace-fort in Old Delhi, close to Chandni Chowk. It is closed on Mondays.", "Red Fort"],
      ["Qutb Minar", "A soaring 12th-century tower surrounded by some of Delhi's oldest ruins.", "Qutb Minar"],
      ["Humayun's Tomb", "A garden tomb in red sandstone and marble that came before the Taj Mahal.", "Humayun's Tomb"],
      ["Lotus Temple", "A quiet Bahá'í house of worship shaped like an opening lotus. It is closed on Mondays.", "Lotus Temple"],
      ["Akshardham", "A vast carved temple complex. Allow half a day. It is closed on Mondays.", "Swaminarayan Akshardham (New Delhi)"],
    ],
  },
  {
    name: "Shimla", region: "Himachal Pradesh", km: 180, time: "5 to 6 hours", best: "March to June, and December to January for snow", photo: "Shimla",
    summary: "Hillside streets, cedar woods and cool air, half a day from Patiala.",
    description: "The road climbs from the plains near Chandigarh through Parwanoo and Solan, with plenty of places to stop for tea and a view.\n\nShimla fills up on summer weekends and when snow is forecast, so an early start helps. Cars cannot drive on the Mall and the Ridge: we drop you as near as vehicles are allowed.",
    places: [
      ["The Ridge", "The open square at the top of town, with wide views of the mountains.", "The Ridge, Shimla"],
      ["Mall Road", "Shimla's main walking street for shops, cafes and an evening stroll.", "Mall Road, Shimla"],
      ["Christ Church", "The yellow church on the Ridge, one of the oldest in North India.", "Christ Church, Shimla"],
      ["Jakhu Temple", "A Hanuman temple on the highest hill in town. Keep food and glasses away from the monkeys.", "Jakhu Temple"],
      ["Rashtrapati Niwas", "The former Viceregal Lodge, a grand stone building set in gardens.", "Rashtrapati Niwas"],
      ["Kufri", "A small hill resort beyond Shimla, popular for views and winter snow.", "Kufri, India"],
    ],
  },
  {
    name: "Manali", region: "Himachal Pradesh", km: 325, time: "8 to 9.5 hours", best: "March to June, and December to February for snow", photo: "Manali, Himachal Pradesh",
    summary: "Snow peaks, pine forests and the road to Rohtang.",
    description: "This is a full day on the road. The route leaves the plains for the hills of Himachal and follows the Beas valley through Mandi and Kullu.\n\nWe suggest leaving early and keeping at least two nights in Manali. Rain and snow can slow the hill section, so check conditions before you travel in the monsoon and in winter.",
    places: [
      ["Solang Valley", "Meadows and slopes for paragliding in summer and snow activities in winter.", "Solang Valley"],
      ["Hidimba Devi Temple", "A wooden temple with a tiered roof, standing among tall cedars.", "Hidimba Devi Temple"],
      ["Rohtang Pass", "A high pass that is open for part of the year. Vehicles need a permit, so tell us in advance.", "Rohtang Pass"],
      ["Atal Tunnel", "The long tunnel under the mountains that leads from Manali to the Lahaul valley.", "Atal Tunnel"],
      ["Naggar", "A hillside village with an old timber and stone castle above the Beas.", "Naggar"],
      ["Vashisht", "A village known for its hot springs and old temples, a short drive from town."],
    ],
  },
  {
    name: "Chandigarh", region: "Chandigarh", km: 70, time: "1.5 to 2 hours", best: "October to March", photo: "Chandigarh",
    summary: "A quick run for flights, hospitals, shopping or a day out.",
    description: "Chandigarh is close enough for a same-day return, and it is the nearest large airport for many people in Patiala.\n\nBook one way for an airport or hospital drop, or a round trip if you want the same car to wait and bring you home.",
    places: [
      ["Rock Garden", "Nek Chand's winding garden of sculptures made from waste and stone.", "Rock Garden of Chandigarh"],
      ["Sukhna Lake", "A calm lake below the hills, good for a walk or a boat ride at sunset.", "Sukhna Lake"],
      ["Rose Garden", "Broad lawns and many varieties of rose, at their best around February and March.", "Zakir Hussain Rose Garden"],
      ["Capitol Complex", "Le Corbusier's government buildings, a UNESCO World Heritage site.", "Chandigarh Capitol Complex"],
      ["Pinjore Gardens", "Terraced Mughal-style gardens with fountains, on the road towards Kalka.", "Pinjore Gardens"],
    ],
  },
  {
    name: "Amritsar", region: "Punjab", km: 255, time: "4 to 5 hours", best: "October to March", photo: "Golden Temple",
    summary: "The Golden Temple, Punjab's history and its best-loved food.",
    description: "A smooth drive across Punjab by way of Ludhiana and Jalandhar. A long day trip is possible, but one night lets you see the Golden Temple both after dark and at dawn.\n\nIf you want to watch the border ceremony, plan to leave Amritsar in the early afternoon.",
    places: [
      ["Golden Temple", "Sri Harmandir Sahib, the holiest place in Sikhism. Cover your head and stay for langar.", "Golden Temple"],
      ["Jallianwala Bagh", "The memorial garden to those killed in 1919, a short walk from the temple.", "Jallianwala Bagh"],
      ["Attari-Wagah border", "The evening flag-lowering ceremony. Carry a photo ID and arrive early.", "Attari–Wagah border ceremony"],
      ["Partition Museum", "Personal stories and objects from 1947, in the old Town Hall.", "Partition Museum"],
      ["Gobindgarh Fort", "A restored fort with museums and evening shows.", "Gobindgarh Fort"],
      ["Durgiana Temple", "A Hindu temple set in a pool, with a design that recalls the Golden Temple.", "Durgiana Temple"],
    ],
  },
  {
    name: "Haridwar", region: "Uttarakhand", km: 235, time: "5 to 6 hours", best: "October to April", photo: "Haridwar",
    summary: "The Ganga aarti, old temples and a peaceful start to the hills.",
    description: "Families travel this route for prayers and ceremonies as well as sightseeing. Tell us if elders are travelling, and we will suggest a vehicle that is easy to get in and out of.\n\nMajor bathing days and the Kanwar season bring heavy crowds and road diversions, so book early for those dates.",
    places: [
      ["Har Ki Pauri", "The main ghat, where lamps are floated on the river during the evening aarti.", "Har Ki Pauri"],
      ["Mansa Devi Temple", "A hilltop temple reached by ropeway or on foot, with views over the city.", "Mansa Devi Temple, Haridwar"],
      ["Chandi Devi Temple", "A temple on the hill across the river, also with a ropeway.", "Chandi Devi Temple, Haridwar"],
      ["Rajaji National Park", "Forest safaris to look for elephants, deer and birds. It closes in the monsoon.", "Rajaji National Park"],
    ],
  },
  {
    name: "Rishikesh", region: "Uttarakhand", km: 255, time: "5.5 to 6.5 hours", best: "September to November, and February to May", photo: "Rishikesh",
    summary: "River ghats, yoga and rafting where the Ganga leaves the hills.",
    description: "Rishikesh is a short way beyond Haridwar, and many people visit both on one trip. Two days gives you time for an evening aarti and a morning on the river.\n\nRafting stops in the monsoon, so check with the operator before you plan a trip around it.",
    places: [
      ["Lakshman Jhula", "The famous suspension bridge area. Ask locally which crossing is open to walkers.", "Lakshman Jhula"],
      ["Ram Jhula", "A footbridge that links the ashrams and markets on both banks.", "Ram Jhula"],
      ["Triveni Ghat", "The town's main bathing ghat, with an aarti every evening.", "Triveni Ghat"],
      ["Neelkanth Mahadev", "A Shiva temple reached by a winding forest road above the town.", "Neelkanth Mahadev Temple"],
      ["Beatles Ashram", "The former ashram where the Beatles stayed in 1968, now covered in murals."],
    ],
  },
  {
    name: "Mussoorie", region: "Uttarakhand", km: 240, time: "5.5 to 6.5 hours", best: "March to June, and September to November", photo: "Mussoorie",
    summary: "Ridge-top walks, waterfalls and views over the Doon valley.",
    description: "The drive goes by way of Dehradun, then climbs quickly to the ridge. It is easy to add a stop in Dehradun on the way up or down.\n\nParking is tight on Mussoorie's main roads in season. Choose a hotel with parking if you are keeping the car.",
    places: [
      ["Kempty Falls", "The best-known waterfall in the area, busiest in summer.", "Kempty Falls"],
      ["Landour", "A quieter neighbour with old houses, bakeries and forest walks.", "Landour"],
      ["Robber's Cave", "A river cave near Dehradun where you wade through a narrow gorge.", "Robber's Cave, India"],
      ["Gun Hill", "A viewpoint above the Mall, reached by ropeway."],
      ["Lal Tibba", "One of the highest points in Landour, for long mountain views on a clear day."],
    ],
  },
  {
    name: "Dharamshala", region: "Himachal Pradesh", km: 295, time: "7 to 8 hours", best: "March to June, and September to November", photo: "Dharamshala",
    summary: "Tibetan monasteries and mountain trails below the Dhauladhar range.",
    description: "Most visitors stay in Dharamshala or in McLeod Ganj, a little higher up. The last part of the drive is through the green Kangra valley.\n\nThe area gets very heavy rain in July and August, so spring and autumn are more comfortable.",
    places: [
      ["McLeod Ganj", "A lively hill town with Tibetan food, crafts and cafes.", "McLeod Ganj"],
      ["Namgyal Monastery", "The monastery beside the Dalai Lama's temple complex.", "Namgyal Monastery"],
      ["Triund", "A popular day trek to a grassy ridge facing the Dhauladhar peaks.", "Triund"],
      ["Kangra Fort", "A huge old fort above the meeting of two rivers.", "Kangra Fort"],
      ["Norbulingka Institute", "Gardens and workshops that keep Tibetan arts alive.", "Norbulingka Institute"],
      ["HPCA Stadium", "A cricket ground with one of the finest mountain backdrops anywhere.", "HPCA Stadium"],
    ],
  },
  {
    name: "Dalhousie", region: "Himachal Pradesh", km: 370, time: "8.5 to 10 hours", best: "March to June, and September to November", photo: "Dalhousie, India",
    summary: "Pine-covered hills, colonial churches and the meadow at Khajjiar.",
    description: "Dalhousie is a long drive by way of Pathankot, and worth at least two nights. It is quieter than Shimla and Manali, with good walks close to town.\n\nMany people combine it with Khajjiar and Chamba.",
    places: [
      ["Khajjiar", "A wide green meadow ringed by cedars, with a small lake in the middle.", "Khajjiar"],
      ["Kalatop sanctuary", "Easy forest walks between Dalhousie and Khajjiar.", "Kalatop Khajjiar Sanctuary"],
      ["Chamera Dam", "A deep blue reservoir on the Ravi, below the town.", "Chamera Dam"],
      ["Panchpula", "A picnic spot where several streams come together."],
      ["Dainkund Peak", "A high viewpoint with a short ridge walk to a temple."],
    ],
  },
  {
    name: "Katra", region: "Jammu and Kashmir", km: 430, time: "8.5 to 10 hours", best: "March to June, and September to November", photo: "Katra, Jammu and Kashmir",
    summary: "The base town for the Vaishno Devi yatra.",
    description: "Katra is where the walk to Vaishno Devi begins. We drop you in town, and the car can wait or return for you after the yatra.\n\nYou need to register for the yatra, so do that before you set out. Crowds are largest during Navratri and the summer holidays.",
    places: [
      ["Vaishno Devi Temple", "The cave shrine in the Trikuta hills, reached on foot from Katra.", "Vaishno Devi Temple"],
      ["Trikuta hills", "The three-peaked mountain that rises above the town.", "Trikuta"],
      ["Shiv Khori", "A cave shrine to Shiva, often visited as a day trip from Katra.", "Shiv Khori"],
      ["Patnitop", "A hill resort with meadows and pine woods, for those with an extra day."],
    ],
  },
  {
    name: "Kasauli", region: "Himachal Pradesh", km: 110, time: "2.5 to 3.5 hours", best: "March to June, and September to November", photo: "Kasauli",
    summary: "A small, quiet hill town that is easy to reach for a weekend.",
    description: "Kasauli is one of the nearest hill stations to Patiala, and works as a day trip or an easy night away. The road turns off the Shimla highway after Parwanoo.\n\nIt is a cantonment town, so some areas have entry rules. Carry a photo ID.",
    places: [
      ["Gilbert Trail", "A gentle walk along the hillside, good for birds and views."],
      ["Monkey Point", "The highest point in town, inside an Air Force area. Carry ID and expect limits on phones and cameras."],
      ["Christ Church", "An old stone church among the trees, close to the Mall."],
      ["Barog", "A small stop on the Kalka to Shimla toy train line, a short drive away.", "Barog"],
      ["Kalka-Shimla Railway", "The narrow-gauge mountain railway, a UNESCO World Heritage site.", "Kalka–Shimla Railway"],
    ],
  },
  {
    name: "Jaipur", region: "Rajasthan", km: 440, time: "7.5 to 9 hours", best: "October to March", photo: "Hawa Mahal",
    summary: "Pink facades, hilltop forts and busy bazaars.",
    description: "A long highway drive that is best started early. Keep two nights so you have a full day for the forts and another for the old city.\n\nKeep the car for local sightseeing too, as the main sights are spread out.",
    places: [
      ["Hawa Mahal", "The Palace of Winds, a five-storey front of small latticed windows.", "Hawa Mahal"],
      ["Amber Fort", "A hilltop palace of courtyards and mirrored halls. Go early to avoid the heat.", "Amer Fort"],
      ["City Palace", "Museums and courtyards in the heart of the old city.", "City Palace, Jaipur"],
      ["Jantar Mantar", "Giant stone instruments built to study the sky, a UNESCO World Heritage site.", "Jantar Mantar, Jaipur"],
      ["Nahargarh Fort", "The best place to watch the sun set over the city.", "Nahargarh Fort"],
      ["Jal Mahal", "A palace that seems to float in Man Sagar Lake, on the road to Amber.", "Jal Mahal"],
    ],
  },
  {
    name: "Agra", region: "Uttar Pradesh", km: 460, time: "7.5 to 9 hours", best: "October to March", photo: "Taj Mahal",
    summary: "The Taj Mahal, a great Mughal fort and the ghost city of Fatehpur Sikri.",
    description: "Agra is too far for a comfortable day trip from Patiala, so plan a night there and see the Taj Mahal early the next morning. It pairs well with a stop in Delhi.\n\nThe Taj Mahal is closed to visitors on Fridays.",
    places: [
      ["Taj Mahal", "The white marble tomb Shah Jahan built for Mumtaz Mahal. Closed on Fridays.", "Taj Mahal"],
      ["Agra Fort", "Red sandstone walls around the palaces of the Mughal emperors.", "Agra Fort"],
      ["Fatehpur Sikri", "Akbar's deserted capital, about an hour from the city.", "Fatehpur Sikri"],
      ["Mehtab Bagh", "A garden across the river, with a quiet view of the Taj at sunset.", "Mehtab Bagh"],
      ["Tomb of Itimad-ud-Daulah", "A small, finely inlaid tomb sometimes called the Baby Taj.", "Tomb of I'timād-ud-Daulah"],
      ["Akbar's Tomb", "The emperor's grand tomb and gardens at Sikandra.", "Akbar's tomb"],
    ],
  },
];

/** Sample "from" price: the sample hatchback one-way rate in seed-data. */
export const destinations = (from: (km: number) => number) =>
  routes.map((r, order) => ({
    name: r.name, slug: r.name.toLowerCase(), region: r.region, summary: r.summary, description: r.description,
    image: pic(r.photo).image, imageCredit: pic(r.photo).credit, distanceKm: r.km, travelTime: r.time, bestTime: r.best,
    places: r.places.map(([name, text, photo]) => ({ name, text, ...pic(photo) })),
    startingPrice: from(r.km), isPublished: true, isPopular: order < 5, order,
  }));
