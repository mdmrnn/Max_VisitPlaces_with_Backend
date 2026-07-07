export async function getAvailablePlaces() {
  const response = await fetch("http://localhost:3000/places");
  const data = await response.json();
  if (!response.ok) throw new Error("Failed to fetch places");
  return data.places;
}

export async function updateUserPlaces(places) {
  const response = await fetch("http://localhost:3000/user-places", {
    method: "PUT",
    body: JSON.stringify({ places }),
    headers: {
      "Content-Type": "application/json",
    },
  });
  const resData = await response.json();
  if (!response.ok) throw new Error("Failed to update the user places.");
  return resData.message;
}

export async function getUserPlaces() {
  const response = await fetch("http://localhost:3000/user-places");
  const data = await response.json();
  if (!response.ok) throw new Error("Failed to fetch user places");
  return data.places;
}
