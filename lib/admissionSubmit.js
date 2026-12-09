const LOCAL_API_URL = "/api/admissions";

export async function submitAdmissionForm(data) {
  const response = await fetch(LOCAL_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const message = await response.text().catch(() => "");
    throw new Error(
      `Admission form request failed with status ${response.status}${message ? `: ${message}` : ""}`,
    );
  }

  return response;
}
