import { useEffect, useState } from "react";

export function useFetch(fetchFn, initialValue) {
  const [data, setData] = useState(initialValue);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState();
  useEffect(() => {
    async function getData() {
      setIsFetching(true);
      try {
        const response = await fetchFn();
        setData(response);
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

    getData();
  }, []);

  return {
    data,
    isFetching,
    error,
    setData,
  };
}
