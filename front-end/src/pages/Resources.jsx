import { Link } from "react-router-dom";

function Resources() {
    const resources = [
        {
            icon: "📄",
            title: "Resume Building",
            description:
                "Learn how to create a professional resume that highlights your skills and projects.",
            tips: ["Keep your resume concise", "Highlight your projects", "Mention technical skills"]
        },
        {
            icon: "🎯",
            title: "Interview Preparation",
            description:
                "Prepare for technical and HR interviews with a structured learning approach.",
            tips: ["Practice common questions", "Improve communication", "Understand your projects"]
        },
        {
            icon: "💻",
            title: "DSA Preparation",
            description:
                "Strengthen your problem-solving skills and prepare for coding interviews.",
            tips: ["Practice arrays and strings", "Learn data structures", "Solve coding problems"]
        },
        {
            icon: "🚀",
            title: "Career Growth",
            description:
                "Build your skills, explore opportunities and take the next step in your career.",
            tips: ["Build real projects", "Learn new technologies", "Keep your profile updated"]
        },
        {
            icon: "🔍",
            title: "Job Search Tips",
            description:
                "Discover practical ways to search and apply for jobs effectively.",
            tips: ["Apply for relevant jobs", "Customize your resume", "Track your applications"]
        },
        {
            icon: "🌐",
            title: "Build Your Portfolio",
            description:
                "Showcase your projects and skills through a professional online portfolio.",
            tips: ["Add your best projects", "Include GitHub links", "Keep it updated"]
        }
    ];

    return (
        <div className="resources-page">
            <section className="resources-hero">
                <span>Learn. Prepare. Grow.</span>
                <h1>Career Resources</h1>
                <p>
                    Everything you need to improve your skills, prepare for interviews
                    and build your career.
                </p>
                <Link to="/jobs">Explore Jobs</Link>
            </section>

            <section className="resources-content">
                <div className="resources-heading">
                    <h2>Explore Our Resources</h2>
                    <p>Useful guidance for your career journey.</p>
                </div>

                <div className="resources-grid">
                    {resources.map((resource) => (
                        <div className="resource-card" key={resource.title}>
                            <div className="resource-icon">{resource.icon}</div>

                            <h3>{resource.title}</h3>
                            <p>{resource.description}</p>

                            <ul>
                                {resource.tips.map((tip) => (
                                    <li key={tip}>{tip}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

export default Resources;
