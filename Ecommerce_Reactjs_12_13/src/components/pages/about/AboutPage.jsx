const AboutPage = () => {
  return (
    <div className="container py-5">
      {/* Hero Header */}
      <div className="text-center mb-5 pb-2">
        <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-bold mb-3">
          Our Identity
        </span>
        <h1 className="text-white display-4 fw-extrabold mb-3">Redefining Tech Distribution</h1>
        <p className="text-secondary mx-auto lead" style={{ maxWidth: "680px" }}>
          We hand-curate premium accessories and next-generation smart gadgets to power the modern creator's workflow.
        </p>
      </div>

      {/* Storytelling Grid */}
      <div className="row g-5 align-items-center mb-5 py-4">
        <div className="col-lg-6">
          <div className="position-relative">
            <div 
              className="position-absolute bg-primary bg-opacity-10 rounded-circle" 
              style={{ width: "300px", height: "300px", zIndex: -1, top: "10%", left: "10%", filter: "blur(60px)" }}
            ></div>
            <img 
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=600&auto=format&fit=crop" 
              alt="Our Workspace" 
              className="img-fluid rounded-4 shadow-lg border border-light border-opacity-10 glow-on-hover"
            />
          </div>
        </div>
        <div className="col-lg-6">
          <h2 className="text-white fw-bold mb-4">Born from a vision of excellence</h2>
          <p className="text-secondary">
            Founded in 2024, ApexStore was built to address the lack of high-fidelity tech design items in the mainstream market. We noticed that consumers were forced to choose between cheap plastic accessories or overpriced, generic corporate gear.
          </p>
          <p className="text-secondary">
            Our mission is simple: gather the finest, most ergonomic, and aesthetically outstanding tech items under one roof. We coordinate directly with boutique design firms and manufacturers to ensure that every product passing through our doors meets strict functional and cosmetic criteria.
          </p>
          <div className="mt-4 pt-2">
            <h5 className="text-white fw-bold"><i className="bi bi-quote text-primary me-2"></i>Good design is as little design as possible.</h5>
            <span className="text-secondary small ms-4">— Dieter Rams, design philosophy influence</span>
          </div>
        </div>
      </div>

      {/* Stats Counter Section */}
      <div className="row g-4 mb-5 text-center">
        <div className="col-md-4">
          <div className="glass-card p-4">
            <h1 className="text-gradient display-4 fw-extrabold mb-1">50K+</h1>
            <span className="text-secondary small fw-bold text-uppercase">Happy Customers</span>
          </div>
        </div>
        <div className="col-md-4">
          <div className="glass-card p-4">
            <h1 className="text-gradient display-4 fw-extrabold mb-1">150+</h1>
            <span className="text-secondary small fw-bold text-uppercase">Premium Gadgets</span>
          </div>
        </div>
        <div className="col-md-4">
          <div className="glass-card p-4">
            <h1 className="text-gradient display-4 fw-extrabold mb-1">99.9%</h1>
            <span className="text-secondary small fw-bold text-uppercase">Support SLA</span>
          </div>
        </div>
      </div>

      {/* Core Values Section */}
      <section className="py-5 my-3">
        <h3 className="text-white mb-4 text-center">Core Pillars of Excellence</h3>
        <div className="row g-4">
          <div className="col-md-4">
            <div className="glass-card p-4 h-100">
              <i className="bi bi-lightbulb text-primary fs-1 mb-3"></i>
              <h5 className="text-white fw-bold mb-2">Innovation First</h5>
              <p className="text-secondary small mb-0">
                We hunt down new design architectures and smart protocols before they hit the mass consumer markets.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="glass-card p-4 h-100">
              <i className="bi bi-box2-heart text-primary fs-1 mb-3"></i>
              <h5 className="text-white fw-bold mb-2">Premium Quality</h5>
              <p className="text-secondary small mb-0">
                Crafted using aerospace titanium, medical-grade silicones, and ultra-high durability fabrics.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="glass-card p-4 h-100">
              <i className="bi bi-globe2 text-primary fs-1 mb-3"></i>
              <h5 className="text-white fw-bold mb-2">Eco Conscious</h5>
              <p className="text-secondary small mb-0">
                We prioritize zero-carbon shipping loops, recycled plastics packaging, and long lifecycle products.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
