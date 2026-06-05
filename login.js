const supabaseUrl = "https://fkwasrxvutvtwlxgvbgd.supabase.co";

const supabaseKey = "sb_publishable_jx6cCJPQ16rSkRZoB9h4xQ_K32e86GP";

const client = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

async function login() {

    const email =
        document.getElementById("email").value;

    const password =
        document.getElementById("password").value;

    const { error } =
        await client.auth.signInWithPassword({

            email: email,
            password: password

        });

    if(error){

        alert(error.message);

        return;
    }

    window.location.href =
        "index.html";
}