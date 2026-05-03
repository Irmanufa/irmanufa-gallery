// ========== STORAGE ==========
const STORAGE_KEY = "irmanufa_gallery";

const defaultData = [
  {
    id: "1",
    nama: "Semarak Ramadhan 2025",
    link: "https://drive.google.com/drive/folders/1",
    logo: "https://picsum.photos/id/30/300/200",
  },
  {
    id: "2",
    nama: "Workshop AI & Masa Depan",
    link: "https://drive.google.com/drive/folders/2",
    logo: "https://picsum.photos/id/0/300/200",
  },
  {
    id: "3",
    nama: "Halal Bihalal Keluarga",
    link: "https://drive.google.com/drive/folders/3",
    logo: "https://picsum.photos/id/26/300/200",
  },
  {
    id: "4",
    nama: "Orientasi Mahasiswa Baru",
    link: "https://drive.google.com/drive/folders/4",
    logo: "https://picsum.photos/id/20/300/200",
  },
  {
    id: "5",
    nama: "Seminar Nasional 2025",
    link: "https://drive.google.com/drive/folders/5",
    logo: "https://picsum.photos/id/42/300/200",
  },
];

function getData() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
    return [...defaultData];
  }
  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : [...defaultData];
  } catch (e) {
    return [...defaultData];
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(
    new StorageEvent("storage", {
      key: STORAGE_KEY,
      newValue: JSON.stringify(data),
    }),
  );
  return true;
}

// ========== HELPER ==========
function escapeHtml(str) {
  if (!str) return "";
  return str.replace(/[&<>]/g, function (m) {
    if (m === "&") return "&amp;";
    if (m === "<") return "&lt;";
    if (m === ">") return "&gt;";
    return m;
  });
}

function openDrive(url) {
  if (url && url !== "") {
    window.open(url, "_blank");
  } else {
    Swal.fire({
      icon: "info",
      title: "Info",
      text: "Link Google Drive belum tersedia",
    });
  }
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (toast) {
    toast.querySelector("span").innerText = message || "Data diperbarui!";
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2000);
  }
}

function goToAdmin() {
  window.location.href = "admin.html";
}

// ========== RENDER USER ==========
let searchQuery = "";
let currentView = "grid";

function renderUser() {
  let data = getData();

  if (searchQuery) {
    data = data.filter((item) =>
      item.nama.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }

  // Update stat
  const totalCount = document.getElementById("totalCount");
  if (totalCount) totalCount.innerText = data.length;

  // Render Grid
  const gridView = document.getElementById("gridView");
  if (gridView) {
    if (data.length === 0) {
      gridView.innerHTML = `<div class="empty-state"><i class="fas fa-folder-open"></i><h3>Tidak ada kegiatan</h3><p>Belum ada dokumentasi tersedia</p></div>`;
    } else {
      gridView.innerHTML = data
        .map(
          (item) => `
                <div class="gallery-card" onclick="openDrive('${escapeHtml(item.link)}')">
                    <div class="card-img">
                        ${
                          item.logo
                            ? `<img src="${item.logo}" alt="${escapeHtml(item.nama)}" onerror="this.src='https://picsum.photos/id/1/300/200'">`
                            : `<div class="no-img"><i class="fas fa-images"></i></div>`
                        }
                    </div>
                    <div class="card-info">
                        <h3>${escapeHtml(item.nama)}</h3>
                        <p><i class="fab fa-google-drive"></i> Klik untuk lihat foto</p>
                    </div>
                </div>
            `,
        )
        .join("");
    }
  }

  // Render List
  const listView = document.getElementById("listView");
  if (listView) {
    if (data.length === 0) {
      listView.innerHTML = `<div class="empty-state"><i class="fas fa-folder-open"></i><h3>Tidak ada kegiatan</h3><p>Belum ada dokumentasi tersedia</p></div>`;
    } else {
      listView.innerHTML = data
        .map(
          (item) => `
                <div class="list-item" onclick="openDrive('${escapeHtml(item.link)}')">
                    <div class="list-img">
                        ${
                          item.logo
                            ? `<img src="${item.logo}" alt="${escapeHtml(item.nama)}" onerror="this.src='https://picsum.photos/id/1/60/60'">`
                            : `<div class="no-img"><i class="fas fa-images"></i></div>`
                        }
                    </div>
                    <div class="list-info">
                        <h3>${escapeHtml(item.nama)}</h3>
                        <p><i class="fab fa-google-drive"></i> Google Drive</p>
                    </div>
                    <div class="list-arrow">
                        <i class="fas fa-chevron-right"></i>
                    </div>
                </div>
            `,
        )
        .join("");
    }
  }
}

// ========== VIEW TOGGLE ==========
function setupViewToggle() {
  const gridBtn = document.querySelector('.view-btn[data-view="grid"]');
  const listBtn = document.querySelector('.view-btn[data-view="list"]');
  const gridView = document.getElementById("gridView");
  const listView = document.getElementById("listView");

  if (!gridBtn || !listBtn) return;

  gridBtn.addEventListener("click", () => {
    gridBtn.classList.add("active");
    listBtn.classList.remove("active");
    gridView.style.display = "grid";
    listView.style.display = "none";
    localStorage.setItem("gallery_view", "grid");
  });

  listBtn.addEventListener("click", () => {
    listBtn.classList.add("active");
    gridBtn.classList.remove("active");
    gridView.style.display = "none";
    listView.style.display = "flex";
    localStorage.setItem("gallery_view", "list");
  });

  const savedView = localStorage.getItem("gallery_view");
  if (savedView === "list") {
    listBtn.click();
  }
}

// ========== SEARCH ==========
function setupSearch() {
  const searchInput = document.getElementById("searchInput");
  const clearBtn = document.getElementById("clearBtn");

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      searchQuery = this.value;
      renderUser();
      if (clearBtn) {
        clearBtn.style.display = searchQuery ? "block" : "none";
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchQuery = "";
      renderUser();
      clearBtn.style.display = "none";
    });
  }
}

// ========== SIDEBAR ==========
function setupSidebar() {
  const menuBtn = document.getElementById("menuBtn");
  const sidebar = document.getElementById("sidebar");
  const closeSidebar = document.getElementById("closeSidebar");
  const overlay = document.getElementById("sidebarOverlay");

  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      sidebar.classList.add("open");
      overlay.classList.add("show");
    });
  }

  const closeSidebarFn = () => {
    sidebar.classList.remove("open");
    overlay.classList.remove("show");
  };

  if (closeSidebar) closeSidebar.addEventListener("click", closeSidebarFn);
  if (overlay) overlay.addEventListener("click", closeSidebarFn);
}

// ========== RENDER ADMIN ==========
function renderAdminTable() {
  const tbody = document.getElementById("kegiatanList");
  if (!tbody) return;

  const data = getData();
  const totalBadge = document.getElementById("totalBadge");
  if (totalBadge) totalBadge.innerText = data.length;

  if (data.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="4" class="text-center">Belum ada kegiatan</td></tr>';
    return;
  }

  tbody.innerHTML = data
    .map(
      (item) => `
        <tr>
            <td><img src="${item.logo || "https://picsum.photos/id/1/40/40"}" class="table-logo" onerror="this.src='https://picsum.photos/id/1/40/40'"></td>
            <td><strong>${escapeHtml(item.nama)}</strong></td>
            <td><a href="${item.link}" target="_blank" style="color:#667eea; text-decoration:none;"><i class="fab fa-google-drive"></i> Buka</a></td>
            <td>
                <button class="btn-edit" onclick="editKegiatan('${item.id}')"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn-delete" onclick="deleteKegiatan('${item.id}')"><i class="fas fa-trash"></i> Hapus</button>
            </td>
        </tr>
    `,
    )
    .join("");
}

function setupAdminForm() {
  const form = document.getElementById("kegiatanForm");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const editId = document.getElementById("editId").value;
    const nama = document.getElementById("namaKegiatan").value.trim();
    const link = document.getElementById("linkDrive").value.trim();
    let logo = document.getElementById("logoUrl").value.trim();

    if (!nama || !link) {
      Swal.fire("Error", "Nama dan link wajib diisi!", "error");
      return;
    }

    if (!logo) {
      logo = `https://picsum.photos/id/${Math.floor(Math.random() * 100) + 1}/300/200`;
    }

    const data = getData();

    if (editId) {
      const index = data.findIndex((i) => i.id === editId);
      if (index !== -1) {
        data[index] = { ...data[index], nama, link, logo };
        saveData(data);
        Swal.fire("Berhasil!", "Kegiatan berhasil diupdate", "success");
      }
    } else {
      const newId = Date.now().toString();
      data.push({ id: newId, nama, link, logo });
      saveData(data);
      Swal.fire("Berhasil!", "Kegiatan baru ditambahkan", "success");
    }

    resetForm();
    renderAdminTable();
    renderUser();
    showToast("Data tersimpan!");
  });

  const cancelBtn = document.getElementById("cancelBtn");
  if (cancelBtn) {
    cancelBtn.addEventListener("click", resetForm);
  }

  const logoInput = document.getElementById("logoUrl");
  if (logoInput) {
    logoInput.addEventListener("input", function () {
      const preview = document.getElementById("logoPreview");
      const img = document.getElementById("previewImg");
      if (this.value) {
        preview.style.display = "block";
        img.src = this.value;
        img.onerror = () => (img.src = "https://picsum.photos/id/1/80/80");
      } else {
        preview.style.display = "none";
      }
    });
  }
}

function editKegiatan(id) {
  const data = getData();
  const item = data.find((i) => i.id === id);

  if (item) {
    document.getElementById("editId").value = item.id;
    document.getElementById("namaKegiatan").value = item.nama;
    document.getElementById("linkDrive").value = item.link;
    document.getElementById("logoUrl").value = item.logo || "";
    document.getElementById("formTitle").innerHTML =
      '<i class="fas fa-edit"></i> Edit Kegiatan';

    const preview = document.getElementById("logoPreview");
    const img = document.getElementById("previewImg");
    if (item.logo) {
      preview.style.display = "block";
      img.src = item.logo;
    } else {
      preview.style.display = "none";
    }

    document
      .querySelector(".admin-card")
      ?.scrollIntoView({ behavior: "smooth" });
  }
}

function deleteKegiatan(id) {
  Swal.fire({
    title: "Hapus Kegiatan?",
    text: "Data akan dihapus permanen!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#e74c3c",
    confirmButtonText: "Ya, Hapus!",
    cancelButtonText: "Batal",
  }).then((result) => {
    if (result.isConfirmed) {
      const data = getData();
      const newData = data.filter((i) => i.id !== id);
      saveData(newData);
      renderAdminTable();
      renderUser();
      Swal.fire("Terhapus!", "Kegiatan berhasil dihapus", "success");
      if (document.getElementById("editId").value === id) resetForm();
    }
  });
}

function resetForm() {
  document.getElementById("editId").value = "";
  document.getElementById("namaKegiatan").value = "";
  document.getElementById("linkDrive").value = "";
  document.getElementById("logoUrl").value = "";
  document.getElementById("formTitle").innerHTML =
    '<i class="fas fa-plus-circle"></i> Tambah Kegiatan';
  document.getElementById("logoPreview").style.display = "none";
}

// ========== EXPORT FUNCTION ==========
function exportData() {
  const data = getData();
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "galeri_irmanufa_backup.json";
  a.click();
  URL.revokeObjectURL(url);
  Swal.fire({
    icon: "success",
    title: "Export Berhasil",
    text: "Data telah disimpan",
    timer: 1500,
    showConfirmButton: false,
  });
}

// ========== INITIALIZATION ==========
document.addEventListener("DOMContentLoaded", function () {
  // User page
  if (document.getElementById("gridView")) {
    setTimeout(() => {
      renderUser();
      setupSearch();
      setupViewToggle();
      setupSidebar();

      // Realtime sync
      window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY) {
          renderUser();
          showToast("Galeri diperbarui!");
        }
      });
    }, 100);
  }
});

// Export global functions
window.openDrive = openDrive;
window.goToAdmin = goToAdmin;
window.editKegiatan = editKegiatan;
window.deleteKegiatan = deleteKegiatan;
window.renderAdminTable = renderAdminTable;
window.setupAdminForm = setupAdminForm;
window.resetForm = resetForm;
window.getData = getData;
window.saveData = saveData;
window.exportData = exportData;
