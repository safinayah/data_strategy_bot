
import streamlit as st
from core.input_collector import InputCollector
from core.recommendation_engine import RecommendationEngine
from core.knowledge_base import KnowledgeBaseManager
from utils.report_generator import ReportGenerator

st.set_page_config(page_title="Structa Data Strategy Bot", layout="centered")
st.title("📊 Structa Data Strategy Bot")

with st.form("strategy_form"):
    business_goal = st.text_input("1. What is your main business goal?")
    has_governance = st.radio("2. Do you have data governance in place?", ["Yes", "No"])
    data_quality = st.radio("3. How would you rate your data quality?", ["Poor", "Average", "Good", "Excellent"])
    tech_stack = st.text_input("4. What is your current tech stack?")
    pain_points = st.text_area("5. What are your biggest pain points with data?")
    submitted = st.form_submit_button("Generate Strategy")

if submitted:
    with st.spinner("Generating your strategy report..."):
        user_input = {
            "business_goal": business_goal,
            "has_governance": "yes" if has_governance == "Yes" else "no",
            "data_quality_level": data_quality,
            "tech_stack": tech_stack,
            "pain_points": pain_points,
        }

        collector = InputCollector()
        collector.load_from_dict(user_input)

        kb = KnowledgeBaseManager()
        engine = RecommendationEngine(collector, kb)
        recommendations = engine.generate_recommendations()

        report = ReportGenerator(user_input, recommendations)
        markdown = report.generate_markdown()

        st.markdown("## ✅ Your Data Strategy Report")
        st.markdown(markdown)
