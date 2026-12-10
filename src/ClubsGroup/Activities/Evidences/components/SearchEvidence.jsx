import {useState, useEffect} from "react";

export const SearchEvidence = () => {

    const [search, setSearch] = useState('');

    useEffect(() => {
        console.log(search);

    }, [search]);

    const handleSearch = (e) => {
        setSearch(e.target.value);
    }

    return (
        <div className={'m-2 mb-4 p-0'}>
            <input
                type="text"
                className={'form-control'}
                placeholder={'Buscar evidencia'}
                onChange={handleSearch}
            />
        </div>
    )
}