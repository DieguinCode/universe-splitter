// Docs: https://quantumnumbers.anu.edu.au/

const ANU_QRNG_URL = "https://qrng.anu.edu.au/API/jsonI.php?length=1&type=uint8";

export class QuantumRandomError extends Error {
  constructor(message) {
    super(message);
    this.name = "QuantumRandomError";
  }
}

export async function fetchQuantumRandomIndex(optionsCount) {
  let response;
  try {
    response = await fetch(ANU_QRNG_URL);
  } catch (networkError) {
    throw new QuantumRandomError(
      "Unable to connect to the quantum number server. Check your internet connection."
    );
  }

  if (!response.ok) {
    throw new QuantumRandomError(
      `The quantum server responded with an error (status ${response.status}).`
    );
  }

  let data;
  try {
    data = await response.json();
  } catch (parseError) {
    throw new QuantumRandomError("The response from the quantum server arrived corrupted.");
  }

  if (!data || data.success !== true || !Array.isArray(data.data) || data.data.length === 0) {
    throw new QuantumRandomError("The quantum server returned an invalid response.");
  }

  const quantumByte = data.data[0];
  return quantumByte % optionsCount;
}
