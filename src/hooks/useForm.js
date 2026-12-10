import { useState } from "react";

export const useForm = (initialData = {}) => {

    const [dataForm, setDataForm] = useState(initialData);

    const onInputChange = ({target}) => {
        const {name, value} = target;

        setDataForm(prev => ({
            ...prev,
            [name]: value
        }))
    }

    // onResetForm() vuelve a los datos iniciales; onResetForm(datos) carga esos datos.
    // (Antes usaba initialData.length, que en un objeto siempre es undefined.)
    const onResetForm = (data) => {
        setDataForm(data ?? initialData);
    }

    return {
        ...dataForm,
        dataForm,
        onInputChange,
        onResetForm
    }

}