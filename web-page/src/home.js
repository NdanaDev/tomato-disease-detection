import { useState, useEffect } from "react";
import { makeStyles, withStyles } from "@material-ui/core/styles";
import AppBar from "@material-ui/core/AppBar";
import Toolbar from "@material-ui/core/Toolbar";
import Typography from "@material-ui/core/Typography";
import Avatar from "@material-ui/core/Avatar";
import Container from "@material-ui/core/Container";
import React from "react";
import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";
import { Paper, CardActionArea, CardMedia, Grid, TableContainer, Table, TableBody, TableHead, TableRow, TableCell, Button, CircularProgress } from "@material-ui/core";
import tomatoImg from "./tomato.jpg";
import bgImg from "./bg.png";
import { DropzoneArea } from 'material-ui-dropzone';
import { common } from '@material-ui/core/colors';
import Clear from '@material-ui/icons/Clear';




const ColorButton = withStyles((theme) => ({
  root: {
    color: theme.palette.getContrastText(common.white),
    backgroundColor: common.white,
    '&:hover': {
      backgroundColor: '#ffffff7a',
    },
  },
}))(Button);
const axios = require("axios").default;

const useStyles = makeStyles((theme) => ({
  grow: {
    flexGrow: 1,
  },
  clearButton: {
    width: "-webkit-fill-available",
    borderRadius: "15px",
    padding: "15px 22px",
    color: "#000000a6",
    fontSize: "20px",
    fontWeight: 900,
    transition: 'all 0.3s ease',
    '&:hover': {
      transform: 'scale(1.02)',
      boxShadow: '0px 8px 20px rgba(0, 0, 0, 0.15)',
    },
  },
  root: {
    maxWidth: 345,
    flexGrow: 1,
  },
  media: {
    height: 400,
  },
  paper: {
    padding: theme.spacing(2),
    margin: 'auto',
    maxWidth: 500,
  },
  gridContainer: {
    justifyContent: "center",
    padding: "1em 1em 0 1em",
  },
  mainContainer: {
    backgroundImage: `linear-gradient(135deg, #667eea 0%, #764ba2 100%), url(${bgImg})`,
    backgroundBlendMode: 'overlay',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    minHeight: "93vh",
    marginTop: "8px",
    paddingBottom: "40px",
  },
  imageCard: {
    margin: "auto",
    maxWidth: 400,
    height: 500,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    boxShadow: '0px 20px 60px 0px rgba(0, 0, 0, 0.3) !important',
    borderRadius: '20px',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    '&:hover': {
      transform: 'translateY(-5px)',
      boxShadow: '0px 25px 70px 0px rgba(0, 0, 0, 0.4) !important',
    },
  },
  imageCardEmpty: {
    height: 'auto',
    backgroundColor: 'transparent !important',
  },
  noImage: {
    margin: "auto",
    width: 400,
    height: "400 !important",
  },
  input: {
    display: 'none',
  },
  uploadIcon: {
    background: 'white',
  },
  tableContainer: {
    backgroundColor: 'transparent !important',
    boxShadow: 'none !important',
  },
  table: {
    backgroundColor: 'transparent !important',
  },
  tableHead: {
    backgroundColor: 'transparent !important',
  },
  tableRow: {
    backgroundColor: 'transparent !important',
  },
  tableCell: {
    fontSize: '20px',
    backgroundColor: 'transparent !important',
    borderColor: 'transparent !important',
    color: '#000000a6 !important',
    fontWeight: 'bolder',
    padding: '1px 24px 1px 16px',
  },
  tableCell1: {
    fontSize: '14px',
    backgroundColor: 'transparent !important',
    borderColor: 'transparent !important',
    color: '#000000a6 !important',
    fontWeight: 'bolder',
    padding: '1px 24px 1px 16px',
  },
  tableBody: {
    backgroundColor: 'transparent !important',
  },
  text: {
    color: 'white !important',
    textAlign: 'center',
  },
  buttonGrid: {
    maxWidth: "416px",
    width: "100%",
  },
  detail: {
    backgroundColor: 'white',
    display: 'flex',
    justifyContent: 'center',
    flexDirection: 'column',
    alignItems: 'center',
  },
  appbar: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)',
    color: 'white',
    padding: '8px 0',
  },
  loader: {
    color: '#667eea !important',
  },
  recommendationsCard: {
    margin: "auto",
    marginTop: "30px",
    maxWidth: 800,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    boxShadow: '0px 20px 60px 0px rgba(0, 0, 0, 0.3) !important',
    borderRadius: '20px',
    padding: '30px',
    transition: 'transform 0.3s ease',
    '&:hover': {
      transform: 'translateY(-3px)',
    },
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginTop: '20px',
    marginBottom: '12px',
  },
  description: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '15px',
  },
  listItem: {
    fontSize: '15px',
    color: '#444',
    marginBottom: '10px',
    paddingLeft: '5px',
    lineHeight: '1.6',
  },
}));
export const ImageUpload = () => {
  const classes = useStyles();
  const [selectedFile, setSelectedFile] = useState();
  const [preview, setPreview] = useState();
  const [data, setData] = useState();
  const [image, setImage] = useState(false);
  const [isLoading, setIsloading] = useState(false);
  const [error, setError] = useState(null);
  let confidence = 0;

  const sendFile = async () => {
    if (!image) {
      return;
    }
    const formData = new FormData();
    formData.append("file", selectedFile);
    try {
      const res = await axios({
        method: "post",
        url: process.env.REACT_APP_API_URL,
        data: formData,
      });
      if (res && res.status === 200) {
        setData(res.data);
        setError(null);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } catch (err) {
      console.error("Prediction request failed:", err);
      setError("Failed to reach the prediction service. Is the API running?");
    } finally {
      setIsloading(false);
    }
  }

  const clearData = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setData(null);
    setImage(false);
    setSelectedFile(null);
    setPreview(null);
    setError(null);
  };

  useEffect(() => {
    if (!selectedFile) {
      setPreview(undefined);
      return;
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  useEffect(() => {
    if (!preview) {
      return;
    }
    setIsloading(true);
    sendFile();
  }, [preview]);

  const onSelectFile = (files) => {
    if (!files || files.length === 0) {
      setSelectedFile(undefined);
      setImage(false);
      setData(undefined);
      return;
    }
    setSelectedFile(files[0]);
    setData(undefined);
    setImage(true);
  };

  if (data) {
    confidence = (parseFloat(data.pred_conf) * 100).toFixed(2);
  }

  return (
    <React.Fragment>
      <AppBar position="static" className={classes.appbar}>
        <Toolbar>
          <Typography className={classes.title} variant="h6" noWrap>
            Tomato Disease Detection
          </Typography>
          <div className={classes.grow} />
          <Avatar src={tomatoImg}></Avatar>
        </Toolbar>
      </AppBar>
      <Container maxWidth={false} className={classes.mainContainer} disableGutters={true}>
        <Grid
          className={classes.gridContainer}
          container
          direction="row"
          justifyContent="center"
          alignItems="center"
          spacing={2}
        >
          <Grid item xs={12}>
            <Card className={`${classes.imageCard} ${!image ? classes.imageCardEmpty : ''}`}>
              {image && <CardActionArea>
                <CardMedia
                  className={classes.media}
                  image={preview}
                  component="image"
                  title="Tomato leaf"
                />
              </CardActionArea>
              }
              {!image && <CardContent className={classes.content}>
                <DropzoneArea
                  acceptedFiles={['image/*']}
                  dropzoneText={"Drag and drop an image of a tomato leaf"}
                  onChange={onSelectFile}
                />
              </CardContent>}
              {data && <CardContent className={classes.detail}>
                <TableContainer component={Paper} className={classes.tableContainer}>
                  <Table className={classes.table} size="small" aria-label="simple table">
                    <TableHead className={classes.tableHead}>
                      <TableRow className={classes.tableRow}>
                        <TableCell className={classes.tableCell1}>Label:</TableCell>
                        <TableCell align="right" className={classes.tableCell1}>Confidence:</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody className={classes.tableBody}>
                      <TableRow className={classes.tableRow}>
                        <TableCell component="th" scope="row" className={classes.tableCell}>
                          {data.pred_class}
                        </TableCell>
                        <TableCell align="right" className={classes.tableCell}>{confidence}%</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>}
              {isLoading && <CardContent className={classes.detail}>
                <CircularProgress color="secondary" className={classes.loader} />
                <Typography className={classes.title} variant="h6" noWrap>
                  Processing
                </Typography>
              </CardContent>}
              {error && !isLoading && <CardContent className={classes.detail}>
                <Typography className={classes.title} variant="body1" style={{ color: '#d32f2f', textAlign: 'center' }}>
                  {error}
                </Typography>
                <ColorButton variant="contained" className={classes.clearButton} color="primary" component="span" size="large" onClick={clearData} startIcon={<Clear fontSize="large" />}>
                  Try again
                </ColorButton>
              </CardContent>}
            </Card>
          </Grid>
          {data &&
            <Grid item className={classes.buttonGrid} >

              <ColorButton variant="contained" className={classes.clearButton} color="primary" component="span" size="large" onClick={clearData} startIcon={<Clear fontSize="large" />}>
                Clear
              </ColorButton>
            </Grid>}

          {/* Treatment Recommendations Section */}
          {data && data.treatments && data.treatments.length > 0 &&
            <Grid item xs={12}>
              <Card className={classes.recommendationsCard}>
                <Typography variant="h5" style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontWeight: 'bold',
                  marginBottom: '15px',
                  fontSize: '28px'
                }}>
                  💊 Treatment Recommendations
                </Typography>

                {data.description && (
                  <Typography className={classes.description}>
                    <strong>Description:</strong> {data.description}
                  </Typography>
                )}

                {data.treatments && data.treatments.length > 0 && (
                  <>
                    <Typography className={classes.sectionTitle}>
                      🩺 Treatment Steps:
                    </Typography>
                    <ul style={{ paddingLeft: '20px' }}>
                      {data.treatments.map((treatment, index) => (
                        <li key={index} className={classes.listItem}>
                          {treatment}
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {data.prevention && data.prevention.length > 0 && (
                  <>
                    <Typography className={classes.sectionTitle}>
                      🛡️ Prevention Tips:
                    </Typography>
                    <ul style={{ paddingLeft: '20px' }}>
                      {data.prevention.map((tip, index) => (
                        <li key={index} className={classes.listItem}>
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </Card>
            </Grid>}
        </Grid >
      </Container >
    </React.Fragment >
  );
};
