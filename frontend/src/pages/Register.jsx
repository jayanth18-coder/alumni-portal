import React, { useState } from "react";
import { Link } from "wouter";
import { Form, Button, Row, Col } from "react-bootstrap";
import { api } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import toast from "react-hot-toast";

export default function Register() {
  const { loginWithData } = useAuth();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", role: "student" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/auth/register", form);
      loginWithData(res.token, res.user);
      toast.success("Account created!");
    } catch (err) {
      toast.error(err.message || "Registration failed");
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="text-center mb-4">
          <h2 className="fw-bold">Join the Network</h2>
          <p className="text-muted">Connect with students and alumni</p>
        </div>
        <Form onSubmit={handleSubmit}>
          <Row>
            <Col sm={6}>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-medium text-muted text-uppercase">First Name</Form.Label>
                <Form.Control value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} required />
              </Form.Group>
            </Col>
            <Col sm={6}>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-medium text-muted text-uppercase">Last Name</Form.Label>
                <Form.Control value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} required />
              </Form.Group>
            </Col>
          </Row>
          <Form.Group className="mb-3">
            <Form.Label className="small fw-medium text-muted text-uppercase">Email</Form.Label>
            <Form.Control type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="small fw-medium text-muted text-uppercase">Password</Form.Label>
            <Form.Control type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} minLength={6} required />
          </Form.Group>
          <Form.Group className="mb-4">
            <Form.Label className="small fw-medium text-muted text-uppercase">I am a...</Form.Label>
            <Form.Select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="student">Current Student</option>
              <option value="alumni">Alumni</option>
            </Form.Select>
          </Form.Group>
          <Button variant="primary" type="submit" className="w-100 py-2" disabled={loading}>
            {loading ? <span className="spinner-border spinner-border-sm" /> : "Create Account"}
          </Button>
          <div className="text-center mt-3 text-muted">
            Already have an account? <Link href="/login" className="text-primary fw-semibold text-decoration-none">Sign in</Link>
          </div>
        </Form>
      </div>
    </div>
  );
}
