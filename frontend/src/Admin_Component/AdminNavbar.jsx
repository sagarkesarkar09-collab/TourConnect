// eslint-disable-next-line no-unused-vars
import React, { useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LoggedInUserContext } from '../project_context/LoggedInUserContext';

export default function AdminNavbar() {

    const { userData, setUserData } =
        useContext(LoggedInUserContext);

    const navigateTo = useNavigate();

    console.log(userData);


    function logout() {

        localStorage.removeItem('userData');
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('role');
        localStorage.removeItem('id');

        setUserData(null);

        navigateTo("/login");
    }


    return (

        <div>

            <nav className="navbar navbar-expand-lg bg-body-tertiary">

                <div className="container-fluid">

                    {/* LOGO */}

                    <Link
                        className="navbar-brand"
                        to="/admin"
                    >
                        <i className="bi bi-globe"></i>
                        &nbsp; TourConnect
                    </Link>


                    {/* TOGGLE BUTTON */}

                    <button
                        className="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#navbarSupportedContent"
                        aria-controls="navbarSupportedContent"
                        aria-expanded="false"
                        aria-label="Toggle navigation"
                    >

                        <span className="navbar-toggler-icon"></span>

                    </button>


                    <div
                        className="collapse navbar-collapse"
                        id="navbarSupportedContent"
                    >

                        {/* LEFT SIDE */}

                        <ul className="navbar-nav me-auto mb-2 mb-lg-0">

                       <li className="nav-item">
                       <Link className="nav-link" to="/admin">
                        Home
                       </Link>
                        </li>

                       <li className="nav-item">
                       <Link className="nav-link" to="/admin/categories">
                        Categories
                       </Link>
                    </li>

                    <li className="nav-item">
                   <Link className="nav-link" to="/admin/destinations">
                    Destinations
                   </Link>
                  </li>
                  <li className="nav-item">
                  <Link className="nav-link" to="/admin/tourist-places">
                   Tourist Places
                  </Link>
                   </li>
                   <li className="nav-item">
                    <Link
                     className="nav-link"
                    to="/admin/place-categories"
                     >
                    Place Categories
                     </Link>
                    </li>


                <li className="nav-item">
                <Link
                className="nav-link"
                 to="/admin/hotel-owners">
                Hotel Owners
                </Link>
                </li>

                 <li className="nav-item">
                <Link 
                 className="nav-link"
                 to="/admin/hotels">Hotels</Link>
                </li>

                 <li className="nav-item">
                <Link 
                 className="nav-link"
                  to="/admin/rooms">Rooms</Link>
                </li>

                 <li className="nav-item">
                 <Link 
                  className="nav-link"
                  to="/admin/guides">Guides</Link>
                </li>
                <li className="nav-item">
                <Link className="nav-link"
                 to="/admin/tourists">Tourists</Link>
                </li>
                 <li className="nav-item">
               <Link className="nav-link"
               to="/admin/bookings">Bookings</Link>
                </li>

            </ul>


                        {/* RIGHT SIDE */}

                        <div>

                            <ul className="navbar-nav me-auto mb-2 mb-lg-0">

                                {
                                    userData ?

                                        <>

                                            <li className="nav-item">

                                                <span className="nav-link">
                                                    Admin
                                                </span>

                                            </li>

                                            <li className="nav-item">

                                                <button
                                                    className="nav-link active border-0 bg-transparent"
                                                    onClick={logout}
                                                >
                                                    Logout
                                                </button>

                                            </li>

                                        </>

                                        :

                                        <>

                                            <li className="nav-item">

                                                <Link
                                                    className="nav-link active"
                                                    to="/register"
                                                >
                                                    Register
                                                </Link>

                                            </li>


                                            <li className="nav-item">

                                                <Link
                                                    className="nav-link active"
                                                    to="/login"
                                                >
                                                    Login
                                                </Link>

                                            </li>

                                        </>

                                }

                            </ul>

                        </div>

                    </div>

                </div>

            </nav>

        </div>
    )
}