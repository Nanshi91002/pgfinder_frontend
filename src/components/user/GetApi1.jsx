import axios from "axios";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import "./GetApi1.css";

export const GetApi1 = () => {
  const [users, setUsers] = useState([]);

  const getUser = async () => {
    const response = await axios.get(
      "https://node5.onrender.com/user/user/"
    );
    setUsers(response.data.data);
  };

  const deleteUser = async (id) => {
    const resp = await axios.delete(
      `https://node5.onrender.com/user/user/${id}`
    );

    if (resp.status === 204) {
      toast.success("User deleted successfully ✅");
      getUser();
    }
  };

  useEffect(() => {
    getUser();
  }, []);

  return (
    <div>
      <h1 style={{ textAlign: "center" }}>GET API 1</h1>

      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>NAME</th>
              <th>EMAIL</th>
              <th>ACTION</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user._id.slice(0, 8)}...</td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <button
                    className="delete-btn"
                    onClick={() => deleteUser(user._id)}
                  >
                    DELETE
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};