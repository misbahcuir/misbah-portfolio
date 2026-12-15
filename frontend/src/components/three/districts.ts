/** District towns of Bangladesh: [longitude, latitude], with the other spellings people use. */
const TOWNS: [name: string, lng: number, lat: number, ...also: string[]][] = [
  ["Bagerhat", 89.79, 22.66], ["Bandarban", 92.22, 22.2], ["Barguna", 90.12, 22.16], ["Barishal", 90.35, 22.7, "Barisal"],
  ["Bhola", 90.65, 22.69], ["Bogura", 89.37, 24.85, "Bogra"], ["Brahmanbaria", 91.11, 23.96], ["Chandpur", 90.67, 23.23],
  ["Chittagong", 91.8, 22.36, "Chattogram"], ["Chuadanga", 88.84, 23.64], ["Cumilla", 91.18, 23.46, "Comilla"], ["Cox's Bazar", 91.98, 21.45],
  ["Dhaka", 90.41, 23.81], ["Dinajpur", 88.64, 25.63], ["Faridpur", 89.84, 23.6], ["Feni", 91.4, 23.02],
  ["Gaibandha", 89.54, 25.33], ["Gazipur", 90.42, 24.0], ["Gopalganj", 89.83, 23.01], ["Habiganj", 91.42, 24.38],
  ["Jamalpur", 89.94, 24.92], ["Jashore", 89.21, 23.17, "Jessore"], ["Jhalokati", 90.2, 22.64], ["Jhenaidah", 89.17, 23.54],
  ["Joypurhat", 89.02, 25.1], ["Khagrachhari", 91.98, 23.12], ["Khulna", 89.55, 22.82], ["Kishoreganj", 90.78, 24.44],
  ["Kurigram", 89.64, 25.81], ["Kushtia", 89.12, 23.9], ["Lakshmipur", 90.84, 22.94], ["Lalmonirhat", 89.45, 25.92],
  ["Madaripur", 90.2, 23.16], ["Magura", 89.42, 23.49], ["Manikganj", 90.0, 23.86], ["Meherpur", 88.63, 23.76],
  ["Moulvibazar", 91.77, 24.48], ["Munshiganj", 90.53, 23.54], ["Mymensingh", 90.4, 24.75], ["Naogaon", 88.94, 24.8],
  ["Narail", 89.5, 23.17], ["Narayanganj", 90.5, 23.62], ["Narsingdi", 90.72, 23.92], ["Natore", 88.99, 24.42],
  ["Chapainawabganj", 88.27, 24.6], ["Netrokona", 90.73, 24.88], ["Nilphamari", 88.86, 25.93], ["Noakhali", 91.1, 22.87],
  ["Pabna", 89.24, 24.0], ["Panchagarh", 88.55, 26.33], ["Patuakhali", 90.33, 22.36], ["Pirojpur", 89.97, 22.58],
  ["Rajbari", 89.64, 23.76], ["Rajshahi", 88.6, 24.37], ["Rangamati", 92.18, 22.65], ["Rangpur", 89.25, 25.75],
  ["Satkhira", 89.07, 22.71], ["Shariatpur", 90.35, 23.24], ["Sherpur", 90.02, 25.02], ["Sirajganj", 89.7, 24.45],
  ["Sunamganj", 91.4, 25.07, "Shunamganj"], ["Sylhet", 91.87, 24.9], ["Tangail", 89.92, 24.25], ["Thakurgaon", 88.46, 26.03],
];

export type Place = { name: string; lng: number; lat: number };

/** The districts a text mentions, in the spelling the text uses. */
export function placesIn(text: string): Place[] {
  return TOWNS.flatMap(([name, lng, lat, ...also]) => {
    const found = [name, ...also].find((n) => new RegExp(`\\b${n}\\b`, "i").test(text));
    return found ? [{ name: found, lng, lat }] : [];
  });
}
