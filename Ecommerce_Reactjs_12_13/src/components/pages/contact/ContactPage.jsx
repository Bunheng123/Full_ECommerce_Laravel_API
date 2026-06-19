import { useState } from "react";

const ContactPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  
  const [submitting, setSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    // Simulate sending message API
    setTimeout(() => {
      setSubmitting(false);
      setToastMessage("Your message has been sent successfully!");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      
      setTimeout(() => {
        setToastMessage(null);
      }, 3000);
    }, 1500);
  };

  return (
    <div className="container py-5">
      {/* Toast Alert */}
      {toastMessage && (
        <div 
          className="position-fixed bottom-0 end-0 m-4 p-3 rounded shadow-lg glass-card border border-primary border-opacity-50 text-white d-flex align-items-center gap-2" 
          style={{ zIndex: 1050 }}
        >
          <i className="bi bi-envelope-check-fill text-primary fs-4"></i>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="text-center mb-5 pb-2">
        <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-bold mb-3">
          Get in Touch
        </span>
        <h1 className="text-white display-4 fw-extrabold mb-3">Connect With Our Team</h1>
        <p className="text-secondary mx-auto lead" style={{ maxWidth: "600px" }}>
          Have technical questions about our items, API configurations, or bulk orders? We're here to assist.
        </p>
      </div>

      <div className="row g-5">
        {/* Contact Info Cards */}
        <div className="col-lg-5">
          <div className="d-flex flex-column gap-4">
            
            {/* Phone Card */}
            <div className="glass-card p-4 d-flex gap-3 align-items-start border border-light border-opacity-10">
              <div className="bg-primary bg-opacity-10 rounded-circle p-3 d-flex align-items-center justify-content-center text-primary">
                <i className="bi bi-telephone-fill fs-4"></i>
              </div>
              <div>
                <h5 className="text-white fw-bold mb-1">Phone Helpline</h5>
                <p className="text-secondary small mb-2">Speak directly with tech consultants.</p>
                <a href="tel:+15550199" className="text-primary text-decoration-none fw-bold">+1 (555) 0199-8800</a>
              </div>
            </div>

            {/* Email Card */}
            <div className="glass-card p-4 d-flex gap-3 align-items-start border border-light border-opacity-10">
              <div className="bg-primary bg-opacity-10 rounded-circle p-3 d-flex align-items-center justify-content-center text-primary">
                <i className="bi bi-envelope-fill fs-4"></i>
              </div>
              <div>
                <h5 className="text-white fw-bold mb-1">Email Support</h5>
                <p className="text-secondary small mb-2">Typically reply within 2 hours.</p>
                <a href="mailto:support@apexstore.com" className="text-primary text-decoration-none fw-bold">support@apexstore.com</a>
              </div>
            </div>

            {/* Location Card */}
            <div className="glass-card p-4 d-flex gap-3 align-items-start border border-light border-opacity-10">
              <div className="bg-primary bg-opacity-10 rounded-circle p-3 d-flex align-items-center justify-content-center text-primary">
                <i className="bi bi-geo-alt-fill fs-4"></i>
              </div>
              <div>
                <h5 className="text-white fw-bold mb-1">Global Headquarters</h5>
                <p className="text-secondary small mb-2">Corporate offices & product design lab.</p>
                <span className="text-white fw-semibold">100 Pine Street, Suite 2400, San Francisco, CA 94111</span>
              </div>
            </div>

          </div>
        </div>

        {/* Contact Form */}
        <div className="col-lg-7">
          <div className="glass-card p-5 border border-light border-opacity-10">
            <h3 className="text-white fw-bold mb-4">Send a Message</h3>
            
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label text-secondary small fw-semibold">Full Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Enter your name" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-secondary small fw-semibold">Email Address</label>
                  <input 
                    type="email" 
                    className="form-control" 
                    placeholder="Enter your email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="col-12">
                  <label className="form-label text-secondary small fw-semibold">Subject</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Brief summary of request" 
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  />
                </div>
                <div className="col-12">
                  <label className="form-label text-secondary small fw-semibold">Message Body</label>
                  <textarea 
                    className="form-control" 
                    rows="5" 
                    placeholder="Write details of your question here..." 
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  ></textarea>
                </div>
                <div className="col-12 mt-4">
                  <button 
                    type="submit" 
                    className="btn btn-primary px-5 py-3 rounded-pill fw-bold w-100 w-sm-auto d-flex align-items-center justify-content-center gap-2"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        Sending Message...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send-fill"></i> Send Message
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Map Placeholder */}
      <div className="mt-5 pt-4">
        <div className="glass-card p-2 border border-light border-opacity-10" style={{ height: "300px", borderRadius: "20px", overflow: "hidden" }}>
          <div 
            className="w-100 h-100 rounded-3 bg-dark d-flex flex-column align-items-center justify-content-center border border-light border-opacity-5 relative"
            style={{ 
              backgroundImage: "radial-gradient(var(--primary) 0.5px, transparent 0.5px), radial-gradient(var(--primary) 0.5px, #07090e 0.5px)",
              backgroundSize: "20px 20px",
              backgroundPosition: "0 0, 10px 10px",
              opacity: 0.8
            }}
          >
            <div className="text-center p-4 glass-card border border-light border-opacity-10 shadow-lg">
              <i className="bi bi-map-fill text-primary display-4 mb-2 d-inline-block"></i>
              <h5 className="text-white fw-bold mb-1">Apex Labs Satellite Map</h5>
              <p className="text-secondary small mb-0">Interactive maps disabled for privacy. Pin: 37.7946&deg; N, 122.4005&deg; W</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
