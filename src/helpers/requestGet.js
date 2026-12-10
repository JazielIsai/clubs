import { apiFetch } from "./apiFetch";

export async function requestGet (serviceName) {

    try {
        const responseGet = await apiFetch(serviceName);
        return await responseGet.text();

    } catch (err) {
        console.log(err);
        return '';
    }

}
