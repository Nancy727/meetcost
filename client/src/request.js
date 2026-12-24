// Runs load() and passes on its result. Returns a function that cancels it:
// after that a slow reply or failure is ignored.
export function startRequest(load, onDone, onError) {
  let isCurrent = true;

  load().then(
    (data) => {
      if (isCurrent) onDone(data);
    },
    (error) => {
      if (isCurrent) onError(error);
    }
  );

  return () => {
    isCurrent = false;
  };
}
