fetch("crime-data.json")
.then(response => response.json())
.then(data => {

    // =========================
    // Dashboard Cards
    // =========================

    document.getElementById("totalCrimes").textContent = data.length;

    const theft = data.filter(c => c.type === "Theft").length;
    const cyber = data.filter(c => c.type === "Cyber Crime").length;
    const assault = data.filter(c => c.type === "Assault").length;
    const vehicle = data.filter(c => c.type === "Vehicle Theft").length;

    document.getElementById("theftCount").textContent = theft;
    document.getElementById("cyberCount").textContent = cyber;
    document.getElementById("assaultCount").textContent = assault;

    // =========================
    // Pie Chart
    // =========================

    new Chart(
        document.getElementById("crimeChart"),
        {
            type: "pie",
            data: {
                labels: [
                    "Theft",
                    "Cyber Crime",
                    "Assault",
                    "Vehicle Theft"
                ],
                datasets: [{
                    data: [
                        theft,
                        cyber,
                        assault,
                        vehicle
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true
            }
        }
    );

    // =========================
    // Area Count Analysis
    // =========================

    const areaCounts = {};

    data.forEach(crime => {

        if (areaCounts[crime.area]) {
            areaCounts[crime.area]++;
        } else {
            areaCounts[crime.area] = 1;
        }

    });

    // =========================
    // Area-wise Bar Chart
    // =========================

    new Chart(
        document.getElementById("areaChart"),
        {
            type: "bar",
            data: {
                labels: Object.keys(areaCounts),
                datasets: [{
                    label: "Crime Count",
                    data: Object.values(areaCounts)
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true
            }
        }
    );

    // =========================
    // Area Safety Score
    // =========================

    const safetyBody =
        document.querySelector("#safetyTable tbody");

    Object.entries(areaCounts)
    .forEach(([area, count]) => {

        const score =
            Math.max(0, 100 - (count * 5));

        let color = "green";

        if (score < 75) {
            color = "red";
        }
        else if (score < 90) {
            color = "orange";
        }

        safetyBody.innerHTML += `
            <tr>
                <td>${area}</td>
                <td>${count}</td>
                <td style="color:${color};font-weight:bold;">
                    ${score}/100
                </td>
            </tr>
        `;
    });

    // =========================
    // Crime Records Table
    // =========================

    const tableBody =
        document.querySelector("#crimeTable tbody");

    function displayTable(records) {

        tableBody.innerHTML = "";

        records.forEach(crime => {

            tableBody.innerHTML += `
                <tr>
                    <td>${crime.id}</td>
                    <td>${crime.type}</td>
                    <td>${crime.area}</td>
                    <td>${crime.date}</td>
                    <td>${crime.status}</td>
                </tr>
            `;
        });
    }

    displayTable(data);

    // =========================
    // Search Function
    // =========================

    const searchBox =
        document.getElementById("areaSearch");

    searchBox.addEventListener("keyup", () => {

        const value =
            searchBox.value.toLowerCase();

        const filtered =
            data.filter(crime =>
                crime.area
                .toLowerCase()
                .includes(value)
            );

        displayTable(filtered);

    });

    // =========================
    // Interactive Map
    // =========================

    const map =
        L.map("map")
        .setView([17.3850, 78.4867], 10);

    L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19
        }
    ).addTo(map);

    data.forEach(crime => {

        if (crime.lat && crime.lng) {

            L.marker([
                crime.lat,
                crime.lng
            ])
            .addTo(map)
            .bindPopup(`
                <b>${crime.type}</b><br>
                Area: ${crime.area}<br>
                Date: ${crime.date}<br>
                Status: ${crime.status}
            `);

        }
    });

    // =========================
    // PDF Report Download
    // =========================

    document
    .getElementById("downloadReport")
    .addEventListener("click", () => {

        const { jsPDF } = window.jspdf;

        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text(
            "Crime Awareness Dashboard Report",
            20,
            20
        );

        doc.setFontSize(12);

        doc.text(
            `Total Crimes: ${data.length}`,
            20,
            40
        );

        doc.text(
            `Theft Cases: ${theft}`,
            20,
            50
        );

        doc.text(
            `Cyber Crime Cases: ${cyber}`,
            20,
            60
        );

        doc.text(
            `Assault Cases: ${assault}`,
            20,
            70
        );

        doc.text(
            `Vehicle Theft Cases: ${vehicle}`,
            20,
            80
        );

        let y = 100;

        doc.setFontSize(14);
        doc.text(
            "Area Safety Scores",
            20,
            y
        );

        y += 10;

        Object.entries(areaCounts)
        .forEach(([area, count]) => {

            const score =
                Math.max(
                    0,
                    100 - (count * 5)
                );

            doc.setFontSize(10);

            doc.text(
                `${area} | Crimes: ${count} | Safety Score: ${score}/100`,
                20,
                y
            );

            y += 8;

        });

        doc.save("Crime_Report.pdf");

    });

})
.catch(error => {

    console.error(
        "Error loading crime data:",
        error
    );

});