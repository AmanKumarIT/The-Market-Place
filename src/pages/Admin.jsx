import React from "react";
import Table from "../components/Table";

function AdminPage() {
  return (
    <div className="container mt-3">
      <div className="d-flex justify-content-left mb-3">
        {/* Admin actions can be re-implemented here */}
      </div>
      <Table />
    </div>
  );
}

export default AdminPage;
