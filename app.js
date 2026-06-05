const supabaseUrl = "https://fkwasrxvutvtwlxgvbgd.supabase.co";
const supabaseKey = "sb_publishable_jx6cCJPQ16rSkRZoB9h4xQ_K32e86GP";

const client = window.supabase.createClient(supabaseUrl, supabaseKey);

let organizationId = null;

checkUser();

async function checkUser() {
  const {
    data: { user },
  } = await client.auth.getUser();

  if (!user) {
    window.location.href = "login.html";

    return;
  }

  loadOrganization(user.email);
}

async function loadOrganization(email) {
  console.log("USER EMAIL:", email);

  const { data, error } = await client
    .from("Admins")
    .select("*")
    .eq("email", email.toLowerCase())
    .single();

  console.log("ADMIN DATA:", data);
  console.log("ADMIN ERROR:", error);

  if (error) {
    console.error(error);

    return;
  }

  organizationId = data.Organizations_id;

  console.log("ORG ID:", organizationId);

  getLeads();
}

async function logout() {
  await client.auth.signOut();

  window.location.href = "login.html";
}

async function getLeads() {
  const table = document.getElementById("leadsTable");

  table.innerHTML = "";

  const { data, error } = await client
    .from("Leads")
    .select("*")
    .eq("Organizations_id", organizationId);

  if (error) {
    console.error(error);

    return;
  }

  document.getElementById("totalLeads").innerText = data.length;

  document.getElementById("rejectedLeads").innerText = data.filter(
    (lead) => lead.status === "Rejected",
  ).length;

  document.getElementById("paidLeads").innerText = data.filter(
    (lead) => lead.status === "Paid",
  ).length;

  document.getElementById("needActionLeads").innerText = data.filter(
    (lead) => lead.status === "New" || lead.status === "Contacted",
  ).length;

  const search = document.getElementById("searchInput").value.toLowerCase();

  const filteredData = data.filter((lead) =>
    lead.parent_name.toLowerCase().includes(search),
  );

  loadReminders(data);

  filteredData.forEach((lead) => {
    table.innerHTML += `
            <tr>

                <td>${lead.parent_name}</td>

                <td>${lead.student_name}</td>

                <td>${lead.phone}</td>

                <td>${lead.package}</td>

                <td>

                <select
                class="status-select"
                onchange="updateStatus(${lead.id}, this.value)"
                >

                        <option value="New" ${lead.status === "New" ? "selected" : ""}>
                            New
                        </option>

                        <option value="Contacted" ${lead.status === "Contacted" ? "selected" : ""}>
                            Contacted
                        </option>

                        <option value="Paid" ${lead.status === "Paid" ? "selected" : ""}>
                            Paid
                        </option>

                        <option value="Rejected" ${lead.status === "Rejected" ? "selected" : ""}>
                            Rejected
                        </option>

                    </select>

                </td>

                <td>

                    <button class="delete-btn" onclick="deleteLead(${lead.id})">

                        Delete

                    </button>

                </td>

            </tr>
            `;
  });
}

async function addLead() {
  const parentName = document.getElementById("parentName").value;

  const studentName = document.getElementById("studentName").value;

  const phone = document.getElementById("phone").value;

  const packageName = document.getElementById("package").value;

  const status = document.getElementById("status").value;

  if (parentName === "" || studentName === "" || phone === "") {
    alert("Please fill all required fields");

    return;
  }

  const { error } = await client.from("Leads").insert([
    {
      parent_name: parentName,

      student_name: studentName,

      phone: phone,

      package: packageName,

      status: status,

      Organizations_id: organizationId,
    },
  ]);

  if (error) {
    console.error(error);

    alert("Failed to save lead");

    return;
  }

  document.getElementById("parentName").value = "";

  document.getElementById("studentName").value = "";

  document.getElementById("phone").value = "";

  getLeads();

  alert("Lead saved successfully!");
}

async function updateStatus(id, status) {
  const { error } = await client
    .from("Leads")
    .update({
      status: status,

      last_follow_up: new Date(),
    })
    .eq("id", id);

  if (error) {
    console.error(error);

    return;
  }

  getLeads();
}

async function deleteLead(id) {
  const confirmDelete = confirm("Delete this lead?");

  if (!confirmDelete) {
    return;
  }

  const { error } = await client.from("Leads").delete().eq("id", id);

  if (error) {
    console.error(error);

    return;
  }

  getLeads();
}

function loadReminders(data) {
  const reminderTable = document.getElementById("reminderTable");

  reminderTable.innerHTML = "";
  let hasReminder = false;

  const today = new Date();

  data.forEach((lead) => {
    if (lead.status === "Paid" || lead.status === "Rejected") {
      return;
    }

    const followUpDate = lead.last_follow_up
      ? new Date(lead.last_follow_up)
      : new Date(lead.created_at);

    const diffTime = today - followUpDate;

    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays >= 2){

    hasReminder = true;
      reminderTable.innerHTML += `
                <tr>

                    <td>${lead.parent_name}</td>

                    <td>${lead.student_name}</td>

                    <td>${diffDays} days</td>

                </tr>
                `;
    }
    if(!hasReminder){

    reminderTable.innerHTML = `
    <tr>
        <td colspan="3">
            🎉 No follow up needed
        </td>
    </tr>
    `;
}
  });
}
