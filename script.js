/* ==========================================================
   SISTEM INFORMASI TAHFIDZ SDIT MAFATIH
   JavaScript Application

   Database:
   - LocalStorage (simulasi)
   - Siap migrasi ke Supabase/API

========================================================== */


/* ==========================================================
   DATABASE INITIALIZATION
========================================================== */


const defaultDatabase = {


    users:[

        {
            id:1,
            nama:"Administrator",
            email:"admin@sdit.com",
            password:"123",
            role:"admin"
        },

        {
            id:2,
            nama:"Ustadz Ahmad",
            email:"guru@sdit.com",
            password:"123",
            role:"guru",
            kelompok:"Tahfidz A"
        },

        {
            id:3,
            nama:"Orang Tua Demo",
            email:"ortu@sdit.com",
            password:"123",
            role:"ortu"
        }

    ],



    groups:[

        {
            id:1,
            nama:"Tahfidz A"
        },

        {
            id:2,
            nama:"Tahfidz B"
        },

        {
            id:3,
            nama:"Tahfidz C"
        }

    ],



    students:[


        {
            id:1,
            nama:"Ahmad Fauzan",
            kelompok:"Tahfidz A"
        },


        {
            id:2,
            nama:"Muhammad Rizki",
            kelompok:"Tahfidz A"
        },


        {
            id:3,
            nama:"Abdullah",
            kelompok:"Tahfidz B"
        },


        {
            id:4,
            nama:"Ali Hasan",
            kelompok:"Tahfidz C"
        }


    ],



    tahfidzLogs:[

        {

            id:1,

            tanggal:"2026-01-10",

            guru:"Ustadz Ahmad",

            siswa:"Ahmad Fauzan",

            kelompok:"Tahfidz A",

            juz:30,

            surah:"An-Naba",

            ayatAwal:1,

            ayatAkhir:20,

            status:"Lancar",

            jenis:"Ziyadah",

            catatan:"Bagus"

        }

    ]


};



/* ==========================================================
   LOCAL STORAGE SETUP

   Dalam database asli:

   Ganti fungsi ini dengan:

   Supabase.from()
   Firebase Firestore
   REST API

========================================================== */


function initDatabase(){


    if(!localStorage.getItem("tahfidzDB")){


        localStorage.setItem(

            "tahfidzDB",

            JSON.stringify(defaultDatabase)

        );


    }


}



function getDatabase(){


    return JSON.parse(

        localStorage.getItem("tahfidzDB")

    );


}



function saveDatabase(data){


    localStorage.setItem(

        "tahfidzDB",

        JSON.stringify(data)

    );


}



/* ==========================================================
   SESSION
========================================================== */


function setSession(user){


    localStorage.setItem(

        "currentUser",

        JSON.stringify(user)

    );


}



function getSession(){


    return JSON.parse(

        localStorage.getItem("currentUser")

    );


}



function clearSession(){


    localStorage.removeItem("currentUser");


}



/* ==========================================================
   LOGIN
========================================================== */


document
.getElementById("loginForm")
.addEventListener(

"submit",

function(e){


    e.preventDefault();


    handleLogin();


}

);





function handleLogin(){



    const email =

    document
    .getElementById("email")
    .value;



    const password =

    document
    .getElementById("password")
    .value;



    const db=getDatabase();



    const user=db.users.find(

        u =>

        u.email===email &&

        u.password===password

    );



    if(user){


        setSession(user);



        showToast(

            "Login berhasil",

            "success"

        );



        renderDashboard();



    }

    else{


        showToast(

            "Email atau password salah",

            "error"

        );


    }


}



/* ==========================================================
   RENDER DASHBOARD BERDASARKAN ROLE
========================================================== */


function renderDashboard(){


    const user=getSession();



    document

    .getElementById("login-page")

    .classList.add("hidden");



    document

    .getElementById("admin-dashboard")

    .classList.add("hidden");



    document

    .getElementById("guru-dashboard")

    .classList.add("hidden");



    document

    .getElementById("ortu-dashboard")

    .classList.add("hidden");




    if(!user){

        return;

    }



    if(user.role==="admin"){



        document

        .getElementById("admin-dashboard")

        .classList.remove("hidden");



        renderAdmin();



    }



    if(user.role==="guru"){



        document

        .getElementById("guru-dashboard")

        .classList.remove("hidden");



        renderGuru();



    }



    if(user.role==="ortu"){



        document

        .getElementById("ortu-dashboard")

        .classList.remove("hidden");



        renderOrtu();



    }



}



/* ==========================================================
   LOGOUT
========================================================== */


function handleLogout(){


    clearSession();


    location.reload();


}





/* ==========================================================
   INITIAL LOAD
========================================================== */


window.onload=function(){


    initDatabase();


    if(getSession()){


        renderDashboard();


    }


};
/* ==========================================================
   ADMIN DASHBOARD
========================================================== */


/*
    Render seluruh data Admin

    Database asli:
    SELECT users, students, logs
    FROM database

========================================================== */


function renderAdmin(){


    const db=getDatabase();



    // Statistik

    document
    .getElementById("guru-count")
    .innerText =

    db.users.filter(

        u=>u.role==="guru"

    ).length;



    document
    .getElementById("student-count")
    .innerText =

    db.students.length;



    document
    .getElementById("log-count")
    .innerText =

    db.tahfidzLogs.length;



    document
    .getElementById("ortu-count")
    .innerText =

    db.users.filter(

        u=>u.role==="ortu"

    ).length;



    renderUserTable();


    renderAdminLogs();


    renderStudentTable();


}



/* ==========================================================
   USER TABLE
========================================================== */


function renderUserTable(){


    const tbody =

    document.getElementById("user-table");



    if(!tbody)return;



    tbody.innerHTML="";



    const db=getDatabase();



    db.users.forEach(user=>{



        tbody.innerHTML += `

        <tr>


        <td class="p-3">

        ${user.nama}

        </td>



        <td>

        ${user.email}

        </td>



        <td>

        <span class="badge badge-info">

        ${user.role}

        </span>

        </td>



        <td>


        ${
            user.role !== "admin"

            ?

            `

            <button

            onclick="deleteUser(${user.id})"

            class="bg-red-600 text-white px-3 py-1 rounded">

            Hapus

            </button>

            `

            :

            "-"

        }


        </td>


        </tr>

        `;



    });


}



/* ==========================================================
   TAMBAH USER
========================================================== */


function openUserModal(){


    const modal=

    document.getElementById("userModal");



    modal.classList.remove("hidden");


    modal.classList.add("flex");


}



function closeUserModal(){


    const modal=

    document.getElementById("userModal");


    modal.classList.add("hidden");


}





document

.getElementById("userForm")

.addEventListener(

"submit",

function(e){


e.preventDefault();



addUser();


}

);






function addUser(){



    const db=getDatabase();



    const newUser={


        id:Date.now(),


        nama:

        document

        .getElementById("userName")

        .value,



        email:

        document

        .getElementById("userEmail")

        .value,



        password:

        document

        .getElementById("userPassword")

        .value,



        role:

        document

        .getElementById("userRole")

        .value



    };




    db.users.push(newUser);



    saveDatabase(db);



    closeUserModal();



    renderAdmin();



    showToast(

        "User berhasil ditambahkan",

        "success"

    );


}





/* ==========================================================
   DELETE USER
========================================================== */


function deleteUser(id){


    let db=getDatabase();



    const yakin=

    confirm(

        "Hapus user ini?"

    );



    if(!yakin)return;



    db.users =

    db.users.filter(

        u=>u.id!==id

    );



    saveDatabase(db);



    renderAdmin();



    showToast(

        "User berhasil dihapus",

        "success"

    );



}



/* ==========================================================
   MONITORING LOG ADMIN
========================================================== */


function renderAdminLogs(){


    const tbody=

    document

    .getElementById("admin-log-table");



    if(!tbody)return;



    tbody.innerHTML="";



    const db=getDatabase();



    db.tahfidzLogs.forEach(log=>{



        tbody.innerHTML +=`

        <tr>


        <td>

        ${log.tanggal}

        </td>


        <td>

        ${log.guru}

        </td>



        <td>

        ${log.siswa}

        </td>



        <td>

        ${log.kelompok}

        </td>



        <td>

        Juz ${log.juz}

        </td>



        <td>

        ${log.surah}

        </td>



        <td>

        ${log.ayatAwal}

        -

        ${log.ayatAkhir}

        </td>



        <td>

        <span class="badge badge-success">

        ${log.status}

        </span>

        </td>



        <td>

        ${log.jenis}

        </td>



        </tr>

        `;



    });


}





/* ==========================================================
   STUDENT TABLE ADMIN
========================================================== */


function renderStudentTable(){


    const tbody=

    document

    .getElementById("student-table");



    if(!tbody)return;



    tbody.innerHTML="";



    const db=getDatabase();



    db.students.forEach(student=>{


        const logs=

        db.tahfidzLogs.filter(

            l=>l.siswa===student.nama

        );



        let progress=

        Math.min(

            logs.length*10,

            100

        );



        tbody.innerHTML +=`


        <tr>


        <td>

        ${student.nama}

        </td>



        <td>

        ${student.kelompok}

        </td>



        <td>

        ${

        logs.length

        ?

        logs[logs.length-1].juz

        :

        "-"

        }

        </td>



        <td>

        ${logs.length}

        Setoran

        </td>



        <td>


        <div class="progress-bar">


        <div

        class="progress-fill"

        style="width:${progress}%">

        </div>


        </div>


        </td>


        </tr>


        `;


    });


}
/* ==========================================================
   GURU DASHBOARD
========================================================== */


/*
    Dashboard Guru

    Database asli:

    INSERT INTO tahfidz_logs

    WHERE guru_id = currentUser.id

========================================================== */


function renderGuru(){


    const user=getSession();

    const db=getDatabase();



    // Statistik Guru


    const logs=

    db.tahfidzLogs.filter(

        l=>l.guru===user.nama

    );



    const students=

    db.students.filter(

        s=>s.kelompok===user.kelompok

    );




    document

    .getElementById("guru-total-siswa")

    .innerText=

    students.length;



    document

    .getElementById("guru-total-log")

    .innerText=

    logs.length;



    document

    .getElementById("guru-group")

    .innerText=

    user.kelompok || "-";



    document

    .getElementById("today-progress")

    .innerText=

    logs.filter(

        l=>

        l.tanggal===

        new Date()

        .toISOString()

        .split("T")[0]

    ).length;




    loadGroups();


    loadJuz();


    renderGuruLogs();


    renderGroupProgress();


    renderRanking();


}



/* ==========================================================
   GROUP DROPDOWN
========================================================== */


function loadGroups(){


    const select=

    document

    .getElementById("groupSelect");



    if(!select)return;



    const db=getDatabase();



    select.innerHTML=

    `<option value="">

    Pilih Kelompok

    </option>`;



    db.groups.forEach(group=>{


        select.innerHTML +=`

        <option value="${group.nama}">

        ${group.nama}

        </option>

        `;


    });



}





/* ==========================================================
   STUDENT CASCADE
========================================================== */


document

.addEventListener(

"change",

function(e){



if(e.target.id==="groupSelect"){



    loadStudents(

        e.target.value

    );


}



});





function loadStudents(group){


    const select=

    document

    .getElementById("studentSelect");



    const db=getDatabase();



    select.innerHTML=

    `<option>

    Pilih Siswa

    </option>`;




    db.students

    .filter(

        s=>s.kelompok===group

    )

    .forEach(student=>{


        select.innerHTML +=`

        <option value="${student.nama}">

        ${student.nama}

        </option>

        `;


    });



}




/* ==========================================================
   JUZ DAN SURAH
========================================================== */


const surahData={


30:[

"An-Naba",

"An-Nazi'at",

"Abasa",

"At-Takwir",

"Al-Infitar",

"Al-Muthaffifin",

]

,

29:[

"Al-Mulk",

"Al-Qalam",

"Al-Haqqah"

]

,

28:[

"Al-Mujadilah",

"Al-Hasyr"

]


};






function loadJuz(){


const select=

document

.getElementById("juzSelect");



if(!select)return;



select.innerHTML=

`<option>

Pilih Juz

</option>`;



Object.keys(surahData)

.forEach(juz=>{


select.innerHTML +=`

<option value="${juz}">

Juz ${juz}

</option>

`;


});


}







document

.addEventListener(

"change",

function(e){


if(

e.target.id==="juzSelect"

){


loadSurah(

e.target.value

);


}


}

);






function loadSurah(juz){


const select=

document

.getElementById("surahSelect");



select.innerHTML=

`<option>

Pilih Surah

</option>`;



surahData[juz]

.forEach(surah=>{


select.innerHTML +=`

<option value="${surah}">

${surah}

</option>

`;


});



}




/* ==========================================================
   SIMPAN TAHFIDZ
========================================================== */


document

.getElementById("tahfidzForm")

.addEventListener(

"submit",

function(e){


e.preventDefault();


saveLog();


}

);







function saveLog(){



const db=getDatabase();


const user=getSession();





const status=

document

.querySelector(

'input[name="status"]:checked'

);



const jenis=

document

.querySelector(

'input[name="jenis"]:checked'

);






if(!status || !jenis){


showToast(

"Status dan jenis harus dipilih",

"error"

);


return;


}




const log={


id:Date.now(),


tanggal:

new Date()

.toISOString()

.split("T")[0],



guru:user.nama,



siswa:

document

.getElementById("studentSelect")

.value,



kelompok:

document

.getElementById("groupSelect")

.value,



juz:

document

.getElementById("juzSelect")

.value,



surah:

document

.getElementById("surahSelect")

.value,



ayatAwal:

document

.getElementById("ayatAwal")

.value,



ayatAkhir:

document

.getElementById("ayatAkhir")

.value,



status:

status.value,



jenis:

jenis.value,



catatan:

document

.getElementById("catatan")

.value



};






db.tahfidzLogs.push(log);



saveDatabase(db);



showToast(

"Setoran berhasil disimpan",

"success"

);



document

.getElementById("tahfidzForm")

.reset();



renderGuru();


}







/* ==========================================================
   RIWAYAT GURU
========================================================== */


function renderGuruLogs(){


const tbody=

document

.getElementById("guru-log-table");



if(!tbody)return;



tbody.innerHTML="";



const user=getSession();


const db=getDatabase();



db.tahfidzLogs

.filter(

l=>l.guru===user.nama

)

.forEach(log=>{


tbody.innerHTML +=`


<tr>


<td>${log.tanggal}</td>

<td>${log.siswa}</td>

<td>${log.kelompok}</td>

<td>${log.juz}</td>

<td>${log.surah}</td>

<td>

${log.ayatAwal}

-

${log.ayatAkhir}

</td>

<td>${log.status}</td>

<td>${log.jenis}</td>


</tr>


`;



});


}
/* ==========================================================
   ORANG TUA DASHBOARD
========================================================== */


/*
    Orang tua melihat data anak.

    Database asli:

    SELECT *
    FROM tahfidz_logs
    WHERE student_id = ?

========================================================== */



function renderOrtu(){

    // dashboard kosong sampai melakukan pencarian

}







function searchStudent(){


    const keyword =

    document

    .getElementById("searchStudent")

    .value

    .toLowerCase();



    const db=getDatabase();



    const student=

    db.students.find(

        s=>

        s.nama

        .toLowerCase()

        .includes(keyword)

    );




    if(!student){


        showToast(

            "Data siswa tidak ditemukan",

            "error"

        );


        return;

    }



    displayStudentProgress(student);



}








function displayStudentProgress(student){



    const db=getDatabase();



    const logs=

    db.tahfidzLogs.filter(

        l=>

        l.siswa===student.nama

    );




    document

    .getElementById("studentResult")

    .classList.remove("hidden");





    document

    .getElementById("ortuNama")

    .innerText=

    student.nama;




    document

    .getElementById("ortuKelompok")

    .innerText=

    student.kelompok;





    document

    .getElementById("totalHafalan")

    .innerText=

    logs.length+

    " Setoran";





    const progress=

    Math.min(

        logs.length*10,

        100

    );





    document

    .getElementById("progressBar")

    .style.width=

    progress+"%";





    document

    .getElementById("progressText")

    .innerText=

    progress+"%";







    if(logs.length){



        const last=

        logs[logs.length-1];




        document

        .getElementById("lastJuz")

        .innerText=

        "Juz "+last.juz;




        document

        .getElementById("lastSurah")

        .innerText=

        last.surah;




        document

        .getElementById("lastStatus")

        .innerText=

        last.status;



    }






    renderOrtuHistory(logs);



    calculateOrtuStatistic(logs);



}








function renderOrtuHistory(logs){



    const tbody=

    document

    .getElementById("ortu-history-table");



    if(!tbody)return;



    tbody.innerHTML="";




    logs.forEach(log=>{



        tbody.innerHTML +=`


        <tr>


        <td>

        ${log.tanggal}

        </td>



        <td>

        Juz ${log.juz}

        </td>



        <td>

        ${log.surah}

        </td>



        <td>

        ${log.ayatAwal}

        -

        ${log.ayatAkhir}

        </td>



        <td>

        ${log.status}

        </td>



        <td>

        ${log.jenis}

        </td>



        <td>

        ${log.guru}

        </td>



        </tr>


        `;



    });



}







function calculateOrtuStatistic(logs){



    const ziyadah=

    logs.filter(

        l=>

        l.jenis==="Ziyadah"

    ).length;




    const murajaah=

    logs.filter(

        l=>

        l.jenis==="Murajaah"

    ).length;






    document

    .getElementById("ortuTotalSetoran")

    .innerText=

    logs.length;




    document

    .getElementById("ortuZiyadah")

    .innerText=

    ziyadah;





    document

    .getElementById("ortuMurajaah")

    .innerText=

    murajaah;





    document

    .getElementById("ortuPersen")

    .innerText=

    Math.min(

        logs.length*10,

        100

    )+"%";



}







/* ==========================================================
   EXPORT EXCEL
========================================================== */



function exportToExcel(){



    const db=getDatabase();



    const worksheet=

    XLSX.utils.json_to_sheet(

        db.tahfidzLogs

    );



    const workbook=

    XLSX.utils.book_new();



    XLSX.utils.book_append_sheet(

        workbook,

        worksheet,

        "Tahfidz"

    );



    XLSX.writeFile(

        workbook,

        "Rekap_Tahfidz_SD_Mafatih.xlsx"

    );



}







function exportGuruExcel(){



    const user=getSession();


    const db=getDatabase();



    const data=

    db.tahfidzLogs.filter(

        l=>

        l.guru===user.nama

    );



    const worksheet=

    XLSX.utils.json_to_sheet(data);



    const workbook=

    XLSX.utils.book_new();



    XLSX.utils.book_append_sheet(

        workbook,

        worksheet,

        "Setoran Guru"

    );



    XLSX.writeFile(

        workbook,

        "Rekap_Guru_Tahfidz.xlsx"

    );



}








/* ==========================================================
   TOAST SYSTEM
========================================================== */


function showToast(message,type="success"){



    const container=

    document

    .getElementById("toastContainer");



    if(!container)return;



    const toast=

    document.createElement("div");



    toast.className=

    "toast";



    toast.innerHTML=`

    <b>

    ${

    type==="error"

    ?

    "❌"

    :

    "✅"

    }

    </b>

    ${message}

    `;



    container.appendChild(toast);





    setTimeout(()=>{


        toast.remove();


    },3000);



}






/* ==========================================================
   FINAL APP START
========================================================== */



initDatabase();



if(getSession()){


    renderDashboard();


}