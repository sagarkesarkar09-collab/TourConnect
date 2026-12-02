/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

export default function HotelOwner() {

    const [hotelOwners, setHotelOwners] = useState([])

    const [hotelOwner, setHotelOwner] = useState({
        name: "",
        phone: "",
        email: "",
        user: {
            id: ""
        }
    })

    const [editId, setEditId] = useState(null)


    async function getHotelOwners() {

        try {

            const response = await fetch(
                "http://localhost:8080/api/v1/hotel-owner/all"
            )

            const responseObject = await response.json()

            console.log("Hotel Owners:", responseObject)

            if (response.ok) {

                setHotelOwners(responseObject.data)

            }

        } catch (error) {

            console.log(error)

            toast.error("Unable to fetch hotel owners")
        }
    }


    useEffect(() => {

        getHotelOwners()

    }, [])


    function collectFormData(event) {

        const { name, value } = event.target

        setHotelOwner({
            ...hotelOwner,
            [name]: value
        })
    }


    async function saveHotelOwner(event) {

        event.preventDefault()

        try {

            let url =
                "http://localhost:8080/api/v1/hotel-owner/add"

            let method = "POST"


            if (editId !== null) {

                url =
                    `http://localhost:8080/api/v1/hotel-owner/update/${editId}`

                method = "PUT"
            }


            const response = await fetch(url, {

                method: method,

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(hotelOwner)

            })


            const responseObject = await response.json()

            console.log("Hotel Owner Response:", responseObject)


            if (response.ok) {

                toast.success(responseObject.message)

                clearForm()

                getHotelOwners()

            } else {

                toast.error(
                    responseObject.message ||
                    "Something went wrong"
                )
            }

        } catch (error) {

            console.log(error)

            toast.error("Server error")
        }
    }


    function editHotelOwner(owner) {

        setHotelOwner({
            name: owner.name,
            phone: owner.phone,
            email: owner.email,

            user: {
                id: owner.user?.id || ""
            }
        })

        setEditId(owner.id)
    }


    async function deleteHotelOwner(id) {

        if (!window.confirm(
            "Are you sure you want to delete this hotel owner?"
        )) {
            return
        }


        try {

            const response = await fetch(
                `http://localhost:8080/api/v1/hotel-owner/delete/${id}`,
                {
                    method: "DELETE"
                }
            )


            const responseObject = await response.json()


            if (response.ok) {

                toast.success(responseObject.message)

                getHotelOwners()

            } else {

                toast.error(
                    responseObject.message ||
                    "Unable to delete hotel owner"
                )
            }

        } catch (error) {

            console.log(error)

            toast.error("Server error")
        }
    }


    function clearForm() {

        setHotelOwner({
            name: "",
            phone: "",
            email: "",
            user: {
                id: ""
            }
        })

        setEditId(null)
    }


    return (

        <div className="container mt-4">

            <h2 className="mb-4">
                Hotel Owner Management
            </h2>


            {/* Form */}

            <div className="card shadow mb-4">

                <div className="card-body">

                    <h5 className="mb-3">

                        {editId !== null
                            ? "Update Hotel Owner"
                            : "Add Hotel Owner"}

                    </h5>


                    <form onSubmit={saveHotelOwner}>


                        <div className="mb-3">

                            <label className="form-label">
                                Name
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                name="name"
                                value={hotelOwner.name}
                                onChange={collectFormData}
                                placeholder="Enter name"
                                required
                            />

                        </div>


                        <div className="mb-3">

                            <label className="form-label">
                                Phone
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                name="phone"
                                value={hotelOwner.phone}
                                onChange={collectFormData}
                                placeholder="Enter phone"
                                required
                            />

                        </div>


                        <div className="mb-3">

                            <label className="form-label">
                                Email
                            </label>

                            <input
                                type="email"
                                className="form-control"
                                name="email"
                                value={hotelOwner.email}
                                onChange={collectFormData}
                                placeholder="Enter email"
                                required
                            />

                        </div>


                        <button
                            type="submit"
                            className="btn btn-primary me-2"
                        >

                            {editId !== null
                                ? "Update Hotel Owner"
                                : "Add Hotel Owner"}

                        </button>


                        {editId !== null && (

                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={clearForm}
                            >
                                Cancel
                            </button>

                        )}

                    </form>

                </div>

            </div>


            {/* Table */}

            <div className="card shadow">

                <div className="card-body">

                    <h5 className="mb-3">
                        All Hotel Owners
                    </h5>


                    <table className="table table-bordered table-hover">

                        <thead>

                            <tr>

                                <th>ID</th>
                                <th>Name</th>
                                <th>Phone</th>
                                <th>Email</th>
                                <th>Action</th>

                            </tr>

                        </thead>


                        <tbody>

                            {hotelOwners.length > 0 ? (

                                hotelOwners.map((owner) => (

                                    <tr key={owner.id}>

                                        <td>
                                            {owner.id}
                                        </td>

                                        <td>
                                            {owner.name}
                                        </td>

                                        <td>
                                            {owner.phone}
                                        </td>

                                        <td>
                                            {owner.email}
                                        </td>

                                        <td>

                                            <button
                                                className="btn btn-warning btn-sm me-2"
                                                onClick={() =>
                                                    editHotelOwner(owner)
                                                }
                                            >
                                                Edit
                                            </button>


                                            <button
                                                className="btn btn-danger btn-sm"
                                                onClick={() =>
                                                    deleteHotelOwner(owner.id)
                                                }
                                            >
                                                Delete
                                            </button>

                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>

                                    <td
                                        colSpan="5"
                                        className="text-center"
                                    >
                                        No hotel owners found
                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>
    )
}