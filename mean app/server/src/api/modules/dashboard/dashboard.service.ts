// Volunteer Dashboard Data
export const getVolunteerDashboard = () => {
  return {
    dashboard: "volunteer",
    tasks: [
      { title: "Assist in Event A", status: "Pending" },
      { title: "Collect donations", status: "Completed" }
    ],
    upcomingEvents: 3,
    totalHours: 25
  };
};

// NGO Dashboard Data
export const getNgoDashboard = () => {
  return {
    dashboard: "ngo",
    volunteers: 120,
    eventsHosted: 15,
    donationsReceived: 50000,
    reports: ["Annual Report 2025", "Quarterly Progress"]
  };
};
