import { useRef, useState, useCallback, useEffect } from "react";

import Places from "./components/Places.jsx";
import Error from "./components/Error.jsx";
import Modal from "./components/Modal.jsx";
import DeleteConfirmation from "./components/DeleteConfirmation.jsx";
import logoImg from "./assets/logo.png";
import AvailablePlaces from "./components/AvailablePlaces.jsx";
import { getUserPlaces, updateUserPlaces } from "./http.js";

function App() {
  const selectedPlace = useRef();

  const [userPlaces, setUserPlaces] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState();

  const [errorUpdateUserPlaces, setErrorUpdateUserPlaces] = useState();
  const [modalIsOpen, setModalIsOpen] = useState(false);

  useEffect(() => {
    async function getPlaces() {
      setIsFetching(true);
      try {
        const places = await getUserPlaces();
        setUserPlaces(places);
      } catch (err) {
        setError({
          message:
            err.message ||
            "Could not fetch user places, please try again later.",
        });
      } finally {
        setIsFetching(false);
      }
    }

    getPlaces();
  }, []);

  function handleStartRemovePlace(place) {
    setModalIsOpen(true);
    selectedPlace.current = place;
  }

  function handleStopRemovePlace() {
    setModalIsOpen(false);
  }

  async function handleSelectPlace(selectedPlace) {
    setUserPlaces((prevPickedPlaces) => {
      if (!prevPickedPlaces) {
        prevPickedPlaces = [];
      }
      if (prevPickedPlaces.some((place) => place.id === selectedPlace.id)) {
        return prevPickedPlaces;
      }
      return [selectedPlace, ...prevPickedPlaces];
    });

    try {
      await updateUserPlaces([selectedPlace, ...userPlaces]); // Q: why its not checking the selectedPlace is in userPlaces or not?
    } catch (err) {
      setUserPlaces(userPlaces); //Q: the userPlaces might be updated before we catch error so setUserPlaces(userPlaces) is not rolling back the changes! and do nothing!
      setErrorUpdateUserPlaces({
        message: err.message || "Error updating user places!",
      });
    }
  }

  async function handleRemovePlace() {
    setUserPlaces((prevPickedPlaces) =>
      prevPickedPlaces.filter((place) => place.id !== selectedPlace.current.id),
    );

    try {
      await updateUserPlaces(
        userPlaces.filter((place) => place.id !== selectedPlace.current.id),
      );
    } catch (err) {
      setUserPlaces(userPlaces);
      setErrorUpdateUserPlaces({
        message: err.message || "Failed to delete the place!",
      });
    }

    setModalIsOpen(false);
  }

  function handleError() {
    setErrorUpdateUserPlaces(null);
    setError(null);
  }

  return (
    <>
      <Modal open={errorUpdateUserPlaces} onClose={handleError}>
        {errorUpdateUserPlaces && (
          <Error
            title="An error occured!"
            message={errorUpdateUserPlaces.message}
            onConfirm={handleError}
          />
        )}
      </Modal>
      <Modal open={modalIsOpen} onClose={handleStopRemovePlace}>
        <DeleteConfirmation
          onCancel={handleStopRemovePlace}
          onConfirm={handleRemovePlace}
        />
      </Modal>

      <header>
        <img src={logoImg} alt="Stylized globe" />
        <h1>PlacePicker</h1>
        <p>
          Create your personal collection of places you would like to visit or
          you have visited.
        </p>
      </header>
      <main>
        {error && (
          <Error
            title="An error occured!"
            message={error.message}
            onConfirm={handleError}
          />
        )}
        {!error && (
          <Places
            title="I'd like to visit ..."
            fallbackText="Select the places you would like to visit below."
            // isFetching={isFetching}
            places={userPlaces}
            onSelectPlace={handleStartRemovePlace}
          />
        )}

        <AvailablePlaces onSelectPlace={handleSelectPlace} />
      </main>
    </>
  );
}

export default App;
