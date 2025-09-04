sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "com/zmmr/update_driver/utility/Common",
    "sap/base/Log",
    "sap/ui/core/Fragment",
    "sap/m/MessageBox",
    "com/zmmr/update_driver/utility/Formatter",
  ],
  function (Controller, Common, Log, Fragment, MessageBox, Formatter) {
    "use strict";

    return Controller.extend("com.zmmr.update_driver.controller.Main", {
      onInit: function () {
        var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        this.getOwnerComponent()
          .getRouter()
          .getRoute("home")
          .attachPatternMatched(this.onRouteMatchedHome, this);
        // Passing the default date
        // var oModel = this.getView().getModel("mMainModel");
        // if (!oModel) {
        //   console.error("Model mMainModel not found!");
        //   return;
        // }
        // var oModel = this.getView().getModel("mMainModel"); // your model
        // var oData = oModel.getData(); // get existing data

        // var today = new Date();
        // var dd = String(today.getDate()).padStart(2, "0");
        // var mm = String(today.getMonth() + 1).padStart(2, "0"); // January is 0
        // var yyyy = today.getFullYear();

        // var formattedDate = yyyy + "-" + mm + "-" + dd; // format in yyyy-MM-dd

        // // If your ReturnDate is inside a Table array
        // if (oData.Table && oData.Table.RequestDetail) {
        //   oData.Table.RequestDetail.forEach(function (item) {
        //     if (!item.ReturnDate) {
        //       item.ReturnDate = formattedDate;
        //     }
        //   });
        // }

        // // Update the model again
        // oModel.setData(oData);
        // oModel.refresh(true); // <-- Refresh the bindings
      },
      onRouteMatchedHome: function () {
        this.clearData();
        // this.getPageDetailsProductScan();
      },
      clearData: function () {
        var oModel = this.getView().getModel("mMainModel");
        // var oData = oModel.getProperty("/FinalPage");

        var oData = {
          initData: {
            ImageVisible: false,
            DeletButton: false,
          },
          input: {
            DriverID: "",
            lastDriverID: "",
            BillDocList: "",
            ChBillDocList: "",
            ChNewDriverID: "",
            ChOldDriverID: "",
            MultipleBilDoc: false,
          },
          Table: {
            BillingDocDet: [],
          },
          DD: {
            Driver: [],
          },
          Key: {
            DriverID: "",
            lastDriverID: "",
            ChDriverID: "",
            InvType: "Invoiceout",
          },
          ValueState: {
            DriverID: "None",
            BilDoc: "None",
            ChDriverID: "None",
          },
          Visible: {
            DeleteIcon: false,
            Update: true,
          },
          Enable: {
            UpdateDriverBt: false,
          },
        };

        this.getView().getModel("mMainModel").setData(oData);
        // this.getView().byId("idInputSbin").focus();
      },
      onScanInvoiceChange: function (oEvent) {
        var that = this;
        var oModel = that.getView().getModel("mMainModel");
        var tagNum = oEvent.getParameter("text");
        if (oModel.getProperty("/Key/ChDriverID")) {
          oModel.setProperty("/input/ChBillDocList", tagNum);

          this.onChangeInvoiceChange();
        } else {
          oModel.setProperty("/ValueState/ChDriverID", "Error");
        }
      },
      onScanInvoice: function (oEvent) {
        var that = this;
        var oModel = that.getView().getModel("mMainModel");
        var tagNum = oEvent.getParameter("text");
        var multipleBillDoc = oModel.getProperty("/input/BillDocList");
        var tabData = oModel.getProperty("/Table/BillingDocDet");

        var dublicateInvoice = tabData.find(function (item) {
          return item.Vbeln === tagNum;
        });

        if (!dublicateInvoice) {
          if (oModel.getProperty("/Key/DriverID")) {
            var that = this;
            var oModel = this.getView().getModel("mMainModel");
            var driverID = oModel.getProperty("/Key/DriverID");
            if (!oModel.getProperty("/Visible/DeleteIcon")) {
              oModel.setProperty("/Table/BillingDocDet", []);
            }
            oModel.setProperty("/Visible/DeleteIcon", true);
            oModel.setProperty("/ValueState/BilDoc", "None");
            var url =
              "/sap/opu/odata/sap/ZDM_ODATA_SRV/GetDriverBillDocDet?DriverId='" +
              driverID +
              "'&BillDoc='" +
              tagNum +
              "'&$format=json";
            Common.getAjax(url, true)
              .then(function (success) {
                oModel = that.getView().getModel("mMainModel");
                // success.d.results[0].Mapdate = Formatter.ConvDateforComments(success.d.results[0].Mapdate);
                var res = success.d.results[0];
                res.Mapdate = Formatter.ConvDateforComments(res.Mapdate);

                var tableDate = oModel.getProperty("/Table/BillingDocDet");
                tableDate.push(res);
                oModel.setProperty("/Table/BillingDocDet", tableDate);
                oModel.setProperty("/Enable/UpdateDriverBt", true);
              })
              .catch(function (error) {
                Log.error(error);
                var message = error.responseJSON.error.message.value;
                MessageBox.error(message);
              });
          } else {
            oModel.setProperty("/ValueState/DriverID", "Error");
          }
        } else {
          MessageBox.error("Invoice already added");
        }
      },
      onChangeInvoice: function (oEvent) {
        var that = this;
        var oModel = that.getView().getModel("mMainModel");
        // var tagNum = oEvent.getParameter("text");
        var tagNum = oModel.getProperty("/input/BillDocList");
        var tagNum2 = oModel.getProperty("/input/DeliveryOrder");
        tagNum2 = tagNum2 || "";
        // multipleBillDoc.push({
        // 	BillDoc: tagNum
        // });
        // oModel.setProperty("/input/BillDocList", multipleBillDoc);
        var tabData = oModel.getProperty("/Table/BillingDocDet");

        var dublicateInvoice = tabData.find(function (item) {
          return item.Vbeln === tagNum;
        });

        if (!dublicateInvoice) {
          var that = this;
          var oModel = this.getView().getModel("mMainModel");
          var driverID = oModel.getProperty("/Key/DriverID");
          if (!oModel.getProperty("/Visible/DeleteIcon")) {
            oModel.setProperty("/Table/BillingDocDet", []);
          }
          oModel.setProperty("/Visible/DeleteIcon", true);
          oModel.setProperty("/ValueState/BilDoc", "None");
          // DelDoc
          var url =
            "/sap/opu/odata/sap/ZDM_ODATA_SRV/GetDriverBillDocDet?DriverId='" +
            driverID +
            "'&BillDoc='" +
            tagNum +
            "'&DelDoc='" +
            tagNum2 +
            "'&$format=json";
          Common.getAjax(url, true)
            .then(function (success) {
              oModel = that.getView().getModel("mMainModel");
              var res = success.d.results[0];
              res.Mapdate = Formatter.ConvDateforComments(res.Mapdate);
              var tableDate = oModel.getProperty("/Table/BillingDocDet");
              tableDate.push(res);
              oModel.setProperty("/Table/BillingDocDet", tableDate);
              oModel.setProperty("/Enable/UpdateDriverBt", true);
              oModel.setProperty("/input/BillDocList", "");
            })
            .catch(function (error) {
              Log.error(error);
              oModel.setProperty("/input/BillDocList", "");
              oModel.setProperty("/ValueState/BilDoc", "Error");
              var message = error.responseJSON.error.message.value;
              MessageBox.error(message);
            });
        } else {
          MessageBox.error("Invoice already added");
        }
      },
      onChangeInvoiceChange: function (oEvent) {
        var that = this;
        var oModel = that.getView().getModel("mMainModel");
        // var tagNum = oEvent.getParameter("text");
        var tagNum = oModel.getProperty("/input/ChBillDocList");

        var tabData = oModel.getProperty("/Table/BillingDocDet");

        // oModel.setProperty("/input/ChNewDriverID", "");
        var driverID = encodeURI(" ");
        if (!oModel.getProperty("/Visible/DeleteIcon")) {
          oModel.setProperty("/Table/BillingDocDet", []);
        }

        oModel.setProperty("/ValueState/BilDoc", "None");
        var url =
          "/sap/opu/odata/sap/ZDM_ODATA_SRV/GetDriverBillDocDet?DriverId='" +
          driverID +
          "'&BillDoc='" +
          tagNum +
          "'&$format=json";
        Common.getAjax(url, true)
          .then(function (success) {
            oModel = that.getView().getModel("mMainModel");
            MessageBox.error("Invoice not assigned");
            oModel.setProperty("/input/ChBillDocList", "");
            oModel.setProperty("/input/ChOldDriverID", "");
          })
          .catch(function (error) {
            Log.error(error);

            var message = error.responseJSON.error.message.value;
            oModel = that.getView().getModel("mMainModel");
            if (message.includes("already assigned")) {
              var newId = message.substring(message.length - 8, message.length);
              oModel.setProperty("/input/ChOldDriverID", newId);
              that.onAddChangeTable();
            } else {
              MessageBox.error(message);
              oModel.setProperty("/input/ChBillDocList", "");
              oModel.setProperty("/input/ChOldDriverID", "");
            }
          });
      },
      onMultipleBillDoc: function (oEvent) {
        var oView = this.getView();
        var sName, Id;
        sName = "com.zmmr.update_driver.view.fragment.MultipleBillDoc";
        Id = "MultipleFragment";

        if (!this.byId(Id)) {
          Fragment.load({
            id: oView.getId(),
            name: sName,
            controller: this,
          }).then(function (oDialog) {
            oView.addDependent(oDialog);
            oDialog.open();
          });
        } else {
          this.byId(Id).open();
        }
      },
      onCloseMsg: function () {
        this.byId("MultipleFragment").close();
      },
      onAddMultipleBillDoc: function () {
        var that = this;
        var oModel = that.getView().getModel("mMainModel");
        var multipleBillDoc = oModel.getProperty("/input/BillDocList");
        multipleBillDoc.push({
          BillDoc: "",
        });
        oModel.setProperty("/input/BillDocList", multipleBillDoc);
      },
      onDeleteMultipleBillDocRow: function (oEvent) {
        var oModel = this.getView().getModel("mMainModel");
        var multipleBillDoc = oModel.getProperty("/input/BillDocList");
        var path =
          oEvent.getSource().oPropagatedProperties.oBindingContexts.mMainModel
            .sPath;
        multipleBillDoc = multipleBillDoc.filter(function (item) {
          return item !== oModel.getProperty(path);
        });
        oModel.setProperty("/input/BillDocList", multipleBillDoc);
      },
      onGetAssginedPress: function (oEvent) {
        var that = this;
        var oModel = this.getView().getModel("mMainModel");

        if (oModel.getProperty("/Enable/UpdateDriverBt")) {
          MessageBox.warning(
            "If you want to see assigned Invoices, Scanned data will be lost. Are you sure want to continue? ",
            {
              actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
              emphasizedAction: MessageBox.Action.OK,
              onClose: function (sAction) {
                if (sAction === "OK") {
                  that.onGetAssgined();
                }
              },
            }
          );
        } else {
          that.onGetAssgined();
        }
      },
      onGetAssgined: function (oEvent) {
        var that = this;
        var oModel = this.getView().getModel("mMainModel");
        oModel.setProperty("/Visible/DeleteIcon", false);
        oModel.setProperty("/Table/BillingDocDet", []);
        oModel.setProperty("/Enable/UpdateDriverBt", false);

        var driverID = oModel.getProperty("/Key/DriverID");
        var url =
          "/sap/opu/odata/sap/ZDM_ODATA_SRV/GetAssignedInvoice?Driver='" +
          driverID +
          "'&$format=json";
        Common.getAjax(url, true)
          .then(function (success) {
            oModel = that.getView().getModel("mMainModel");
            var res = success.d.results;
            oModel.setProperty("/Table/BillingDocDet", res);
          })
          .catch(function (error) {
            Log.error(error);
            // var message = error.responseJSON.error.message.value;
          });
      },
      onUpdateDriver: function (oEvent) {
        var that = this;
        var oModel = this.getView().getModel("mMainModel");
        var driverID = oModel.getProperty("/input/DriverID");
        var BillDocList = oModel.getProperty("/Table/BillingDocDet");
        var BillDoc = "";
        var Deldoc = "";
        BillDocList.forEach(function (item) {
          if (BillDoc === "") {
            BillDoc = BillDoc + item.Vbeln;
          } else {
            BillDoc = BillDoc + "," + item.Vbeln;
          }

          if (Deldoc === "") {
            Deldoc = Deldoc + item.Dvbeln;
          } else {
            Deldoc = Deldoc + "," + item.Dvbeln;
          }
        });
        var url =
          "/sap/opu/odata/sap/ZDM_ODATA_SRV/UpdateBillDoc?DriverID='" +
          driverID +
          "'&BillDoc='" +
          BillDoc +
          "'&Deldoc='" +
          Deldoc +
          "'&$format=json";
        Common.getAjax(url, true)
          .then(function (success) {
            oModel = that.getView().getModel("mMainModel");
            var res = success.d.results;
            MessageBox.success("Driver assigned to invoices");
            oModel.setProperty("/input/BillDocList", []);
            // that.onGetAssgined();
            oModel.setProperty("/input/DriverID", "");
            that.clearData();
          })
          .catch(function (error) {
            Log.error(error);
            // var message = error.responseJSON.error.message.value;
          });
      },
      lvDriverID: function (oEvent) {
        var that = this;
        var oModel = this.getView().getModel("mMainModel");
        // var driverID = oModel.getProperty("/input/DriverID");
        var driverID = oEvent.getParameter("value");
        var url =
          "/sap/opu/odata/sap/ZDM_ODATA_SRV/GetDriverId?Sugges='" +
          driverID +
          "'&$format=json";
        Common.getAjax(url, true)
          .then(function (success) {
            oModel = that.getView().getModel("mMainModel");
            var res = success.d.results;

            res.forEach(function (item) {
              item.DdValue = Number(item.DdKey) + " - " + item.DdValue;
            });
            oModel.setProperty("/DD/Driver", res);
          })
          .catch(function (error) {
            Log.error(error);
            // var message = error.responseJSON.error.message.value;
          });
      },
      lvChDriverID: function (oEvent) {
        var that = this;
        var oModel = this.getView().getModel("mMainModel");
        // var driverID = oModel.getProperty("/input/DriverID");
        var driverID = oEvent.getParameter("value");
        var url =
          "/sap/opu/odata/sap/ZDM_ODATA_SRV/GetDriverId?Sugges='" +
          driverID +
          "'&$format=json";
        Common.getAjax(url, true)
          .then(function (success) {
            oModel = that.getView().getModel("mMainModel");
            var res = success.d.results;
            var oldDriver = oModel.getProperty("/input/ChOldDriverID");
            res.forEach(function (item) {
              item.DdValue = Number(item.DdKey) + " - " + item.DdValue;
            });

            var filRes = res.filter(function (item) {
              return item.DdKey !== oldDriver;
            });
            oModel.setProperty("/DD/Driver", filRes);
          })
          .catch(function (error) {
            Log.error(error);
            // var message = error.responseJSON.error.message.value;
          });
      },
      onDriverID: function (oEvent) {
        var oModel = this.getView().getModel("mMainModel");
        var tableData = oModel.getProperty("/Table/BillingDocDet");
        var that = this;
        var lastKey = oModel.getProperty("/Key/lastDriverID");
        var lastValue = oModel.getProperty("/input/lastDriverID");
        var currentKey = oModel.getProperty("/Key/DriverID");
        var currentValue = oModel.getProperty("/input/DriverID");

        if (tableData.length === 0) {
          if (!oEvent.getSource().getSelectedKey()) {
            oModel.setProperty("/input/DriverID", "");
            oModel.setProperty("/Key/DriverID", "");
            oModel.setProperty("/ValueState/DriverID", "Error");
          } else {
            oModel.setProperty("/ValueState/DriverID", "None");
            oModel.setProperty("/Key/lastDriverID", currentKey);
            oModel.setProperty("/input/lastDriverID", currentValue);
          }
        } else {
          if (lastKey !== currentKey) {
            MessageBox.warning(
              "If you want to change the driver, Scanned data will be lost. Are you sure want to continue? ",
              {
                actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
                emphasizedAction: MessageBox.Action.OK,
                onClose: function (sAction) {
                  if (sAction === "OK") {
                    that.clearData();
                    oModel.setProperty("/Key/DriverID", currentKey);
                    oModel.setProperty("/input/DriverID", currentValue);
                    oModel.setProperty("/Key/lastDriverID", currentKey);
                    oModel.setProperty("/input/lastDriverID", currentValue);
                  } else if (sAction === "CANCEL") {
                    oModel.setProperty("/Key/DriverID", lastKey);
                    oModel.setProperty("/input/DriverID", lastValue);
                  }
                },
              }
            );
          }
        }
      },
      onChDriverID: function (oEvent) {
        var oModel = this.getView().getModel("mMainModel");
        var tableData = oModel.getProperty("/Table/BillingDocDet");
        var that = this;
        var lastKey = oModel.getProperty("/Key/lastDriverID");
        var lastValue = oModel.getProperty("/input/lastDriverID");
        var currentKey = oModel.getProperty("/Key/DriverID");
        var currentValue = oModel.getProperty("/input/DriverID");
        if (!oEvent.getSource().getSelectedKey()) {
          oModel.setProperty("/input/ChNewDriverID", "");
          oModel.setProperty("/Key/ChDriverID", "");
          oModel.setProperty("/ValueState/ChDriverID", "Error");
        } else {
          oModel.setProperty("/ValueState/ChDriverID", "None");
        }
      },
      onDeleteRow: function (oEvent) {
        var that = this;
        var selPath = oEvent.getSource().getParent().getBindingContextPath();
        var oModel = this.getView().getModel("mMainModel");
        var multipleBillDoc = oModel.getProperty("/Table/BillingDocDet");
        multipleBillDoc = multipleBillDoc.filter(function (item) {
          return item !== oModel.getProperty(selPath);
        });
        oModel.setProperty("/Table/BillingDocDet", multipleBillDoc);
        if (multipleBillDoc.length === 0) {
          oModel.setProperty("/Visible/DeleteIcon", false);
        }
      },
      onChangeDriver: function (oEvent) {
        var oModel = this.getView().getModel("mMainModel");
        var tabData = oModel.getProperty("/Table/BillingDocDet");
        var that = this;
        if (tabData.length > 0) {
          MessageBox.warning(
            "If you want to update the driver, Scanned data will be lost. Are you sure want to continue? ",
            {
              actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
              emphasizedAction: MessageBox.Action.OK,
              onClose: function (sAction) {
                if (sAction === "OK") {
                  that.clearData();
                  oModel.setProperty("/Visible/Update", false);
                }
              },
            }
          );
        } else {
          this.clearData();
          oModel.setProperty("/Visible/Update", false);
        }
      },
      onUpdateDriverView: function (oEvent) {
        var oModel = this.getView().getModel("mMainModel");
        var tabData = oModel.getProperty("/Table/BillingDocDet");
        var that = this;
        if (tabData.length > 0) {
          MessageBox.warning(
            "If you want to assign the driver, Scanned data will be lost. Are you sure want to continue? ",
            {
              actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
              emphasizedAction: MessageBox.Action.OK,
              onClose: function (sAction) {
                if (sAction === "OK") {
                  that.clearData();
                  oModel.setProperty("/Visible/Update", true);
                }
              },
            }
          );
        } else {
          this.clearData();
          oModel.setProperty("/Visible/Update", true);
        }
      },
      onChangeDriverPress: function (oEvent) {
        var that = this;
        var oModel = this.getView().getModel("mMainModel");
        var oldDriver = "";
        var newDriver = "";
        var Billdoc = "";
        var tableData = oModel.getProperty("/Table/BillingDocDet");

        tableData.forEach(function (item) {
          if (Billdoc === "") {
            Billdoc = Billdoc + item.Vbeln;
          } else {
            Billdoc = Billdoc + "," + item.Vbeln;
          }
          if (newDriver === "") {
            newDriver = newDriver + item.Zdriverid;
          } else {
            newDriver = newDriver + "," + item.Zdriverid;
          }

          if (oldDriver === "") {
            oldDriver = oldDriver + item.Zolddriverid;
          } else {
            oldDriver = oldDriver + "," + item.Zolddriverid;
          }
        });

        var url =
          "/sap/opu/odata/sap/ZDM_ODATA_SRV/ChangeDriver?OldDriverId='" +
          oldDriver +
          "'&NewDriverId='" +
          newDriver +
          "'&BillDoc='" +
          Billdoc +
          "'&$format=json";
        Common.getAjax(url, true)
          .then(function (success) {
            oModel = that.getView().getModel("mMainModel");
            var res = success.d.Message;
            MessageBox.success(res);

            that.clearData();
          })
          .catch(function (error) {
            Log.error(error);
            var message = error.responseJSON.error.message.value;
            MessageBox.error(message);
          });
      },
      onAddChangeTable: function (oEvent) {
        var that = this;
        var oModel = that.getView().getModel("mMainModel");
        // var tagNum = oEvent.getParameter("text");
        var tagNum = oModel.getProperty("/input/ChBillDocList");

        // multipleBillDoc.push({
        // 	BillDoc: tagNum
        // });
        // oModel.setProperty("/input/BillDocList", multipleBillDoc);
        var tabData = oModel.getProperty("/Table/BillingDocDet");
        var oldDriverId = oModel.getProperty("/input/ChOldDriverID");

        var dublicateInvoice = tabData.find(function (item) {
          return item.Vbeln === tagNum;
        });

        if (!dublicateInvoice) {
          var that = this;
          var oModel = this.getView().getModel("mMainModel");
          var driverID = oModel.getProperty("/Key/ChDriverID");
          if (!oModel.getProperty("/Visible/DeleteIcon")) {
            oModel.setProperty("/Table/BillingDocDet", []);
          }
          oModel.setProperty("/Visible/DeleteIcon", true);
          oModel.setProperty("/ValueState/BilDoc", "None");
          var url =
            "/sap/opu/odata/sap/ZDM_ODATA_SRV/GetChDriverBillDocDet?DriverId='" +
            driverID +
            "'&BillDoc='" +
            tagNum +
            "'&$format=json";
          Common.getAjax(url, true)
            .then(function (success) {
              oModel = that.getView().getModel("mMainModel");
              var res = success.d.results[0];
              oModel.setProperty("/Visible/DeleteIcon", true);
              var tableDate = oModel.getProperty("/Table/BillingDocDet");
              res.Zolddriverid = oldDriverId;
              res.Zdriverid = driverID;
              tableDate.push(res);
              oModel.setProperty("/Table/BillingDocDet", tableDate);
              oModel.setProperty("/Enable/UpdateDriverBt", true);
              oModel.setProperty("/input/ChBillDocList", "");
              // oModel.setProperty("/input/ChNewDriverID", "");
              // oModel.setProperty("/Key/ChDriverID", "");
              oModel.setProperty("/input/ChOldDriverID", "");
              // oModel.setProperty("/Key/ChDriverID", "");
            })
            .catch(function (error) {
              Log.error(error);
              oModel.setProperty("/input/BillDocList", "");
              oModel.setProperty("/ValueState/BilDoc", "Error");
              var message = error.responseJSON.error.message.value;
              MessageBox.error(message);
            });
        } else {
          MessageBox.error("Invoice already added");
        }
      },
      onTabIcon: function (oEvent) {
        var headKey = oEvent.getParameter("key");
        if (headKey === "InvoiceIn") {
          this.clearDataIn();
        } else if (headKey === "Invoiceout") {
          this.clearData();
        }
      },
      clearDataIn: function () {
        var oModel = this.getView().getModel("mMainModel");

        var oData = {
          initData: {
            ImageVisible: false,
            DeletButton: false,
          },
          input: {
            DriverID: "",
            lastDriverID: "",
            BillDocList: "",
            ChBillDocList: "",
            ChNewDriverID: "",
            ChOldDriverID: "",
            MultipleBilDoc: false,
            CreateOn: "",
            Site: "",
          },
          Table: {
            BillingDocDet: [],
          },
          DD: {
            Driver: [],
          },
          Key: {
            InvType: "InvoiceIn",
            DriverID: "",
            lastDriverID: "",
            ChDriverID: "",
            Site: [],
            BillDocList: [],
          },
          ValueState: {
            DriverID: "None",
            BilDoc: "None",
            ChDriverID: "None",
          },
          Visible: {
            DeleteIcon: false,
            Update: true,
            searchBut: false,
          },
          Enable: {
            UpdateDriverBt: false,
          },
        };

        this.getView().getModel("mMainModel").setData(oData);
        // this.getView().byId("idInputSbin").focus();
        this.getSite();
      },
      getSite: function () {
        var that = this;
        var oModel = that.getView().getModel("mMainModel");
        var url = "/sap/opu/odata/sap/ZDM_ODATA_SRV/GetSite";
        Common.getAjax(url, true)
          .then(function (success) {
            oModel = that.getView().getModel("mMainModel");
            var res = success.d.results;
            res = res.filter(function (item) {
              return (
                item.DdKey === "2105" ||
                item.DdKey === "2221" ||
                item.DdKey === "2401" ||
                item.DdKey === "2201" ||
                item.DdKey === "2611"
              );
            });
            oModel.setProperty("/DD/Site", res);
          })
          .catch(function (error) {
            Log.error(error);
          });
      },
      InonScanInvoice: function (oEvent) {
        var that = this;
        var oModel = that.getView().getModel("mMainModel");
        var tagNum = oEvent.getParameter("text");
        // var multipleBillDoc = oModel.getProperty("/input/BillDocList");
        // oModel.setProperty("/input/BillDocList", tagNum);
        var fiel = that.getView().byId("idBillDoc");
        var billDocList = oModel.getProperty("/Key/BillDocList");
        var existInput = fiel.getTokens() || [];

        existInput.push(
          new sap.m.Token({
            text: tagNum,
            key: tagNum,
          })
        );
        fiel.setTokens(existInput);
        fiel.setValue("");
        var billDocList = oModel.getProperty("/Key/BillDocList");
        billDocList.push(tagNum);
        oModel.setProperty("/Key/BillDocList", billDocList);
      },
      InonUpdateDriver: function (oEvent) {
        var that = this;
        var oModel = this.getView().getModel("mMainModel");
        var driverID = oModel.getProperty("/input/DriverID");
        var BillDocList = oModel.getProperty("/Table/BillingDocDet");
        var BillDoc = "";
        BillDocList.forEach(function (item) {
          if (BillDoc === "") {
            BillDoc = BillDoc + item.Vbeln;
          } else {
            BillDoc = BillDoc + "," + item.Vbeln;
          }
        });
        var url =
          "/sap/opu/odata/sap/ZDM_ODATA_SRV/UpdateBillDoc?DriverID='" +
          driverID +
          "'&BillDoc='" +
          BillDoc +
          "'&$format=json";
        Common.getAjax(url, true)
          .then(function (success) {
            oModel = that.getView().getModel("mMainModel");
            var res = success.d.results;
            MessageBox.success("Driver assigned to invoices");
            oModel.setProperty("/input/BillDocList", []);
            // that.onGetAssgined();
            oModel.setProperty("/input/DriverID", "");
            that.clearData();
          })
          .catch(function (error) {
            Log.error(error);
            // var message = error.responseJSON.error.message.value;
          });
      },
      onSearch: function (oEvent) {
        var that = this;
        var oModel = this.getView().getModel("mMainModel");
        var driverID = oModel.getProperty("/Key/DriverID");
        var Site = oModel.getProperty("/input/Site");
        var SiteKeys = oModel.getProperty("/Key/Site");
        var InvoiceKeys = oModel.getProperty("/Key/BillDocList");
        var Invoice = oModel.getProperty("/input/BillDocList");
        var CrDate = oModel.getProperty("/input/CreateOn");
        var tagNum1 = oModel.getProperty("/input/DeliveryOrder");
        tagNum1 = tagNum1 || "";
        if (CrDate) {
          CrDate = CrDate.split(".");
          var DateObj = new Date(CrDate);
          // var Day = DateObj.getDate() < 10 ? '0' + DateObj.getDate() : DateObj.getDate();
          // var month = Number(DateObj.getMonth()) + 1 < 10 ? '0' + (Number(DateObj.getMonth()) + 1) : Number(DateObj.getMonth()) + 1;
          // var year = DateObj.getFullYear();

          var Day = CrDate[0];
          var month = CrDate[1];
          var year = CrDate[2];
          CrDate = year + month + Day;
        } else {
          CrDate = "";
        }
        var site = "";
        if (SiteKeys.length > 0) {
          SiteKeys.forEach(function (item) {
            if (site === "") {
              site = item;
            } else {
              site = site + "," + item;
            }
          });
        }
        var inv = "";
        if (InvoiceKeys.length > 0) {
          InvoiceKeys.forEach(function (item) {
            if (inv === "") {
              inv = item;
            } else {
              inv = inv + "," + item;
            }
          });
        }
        var url =
          "/sap/opu/odata/sap/ZDM_ODATA_SRV/GetInvoiceLog?Driver='" +
          driverID +
          "'&Site='" +
          site +
          "'&Invoice='" +
          inv +
          "'&CreatedOn='" +
          CrDate +
          "'&DelDoc='" +
          tagNum1 +
          "'&$format=json";
        // BusyIndicator.show();
        var con = true;
        var msg = "Please enter";
        var fields = "";
        if (driverID !== "") {
          if (site === "") {
            con = false;
            if (fields === "") {
              fields = "Site";
            } else {
              fields = fields + ", Site";
            }
          }
        }
        if (site !== "") {
          if (CrDate === "") {
            con = false;
            if (fields === "") {
              fields = "Created On";
            } else {
              fields = fields + ", Created On";
            }
          }
        }

        if (CrDate !== "") {
          if (site === "") {
            con = false;
            if (fields === "") {
              fields = "Site";
            } else {
              fields = fields + ", Site";
            }
          }
        }
        if (
          CrDate === "" &&
          site === "" &&
          driverID === "" &&
          inv === "" &&
          tagNum1 === ""
        ) {
          con = false;
          if (fields === "") {
            fields = "search inputs";
          } else {
            fields = fields + " search inputs";
          }
        }
        if (!con) {
          msg = msg + " " + fields;
          MessageBox.error(msg);
        } else {
          Common.getAjax(url, true)
            .then(function (success) {
              oModel = that.getView().getModel("mMainModel");
              var res = success.d.results;
              res.forEach(function (item) {
                item.InvoiceStatusDD = [
                  {
                    DdValue: "Cancelled",
                  },
                  {
                    DdValue: "Returned",
                  },
                  {
                    DdValue: "Pending with SM",
                  },
                  {
                    DdValue: "Pending with Merchandiser",
                  },
                  {
                    DdValue: "Pending with Customer",
                  },
                  {
                    DdValue:
                      "Pending with Delivery Window Missed- Receiving Delay ",
                  },
                  {
                    DdValue: "Barcode Issue/Barcode Not Scanning ",
                  },
                  {
                    DdValue: "Double Order   ",
                  },
                  {
                    DdValue: "Wrong Order By Customer ",
                  },
                  {
                    DdValue: "Wrong Order By Salesman ",
                  },
                  {
                    DdValue: "Hold/Postponed By Salesman ",
                  },
                  {
                    DdValue: "Grv Issue ",
                  },
                  {
                    DdValue: "Lpo Expired - Business ",
                  },
                  {
                    DdValue: "Merchandiser Not Available ",
                  },
                  {
                    DdValue: "No Appointment",
                  },
                  {
                    DdValue: "No Receiving On Friday",
                  },
                  {
                    DdValue: "No Receiving On Saturday",
                  },
                  {
                    DdValue: "Reciever Not Available",
                  },
                  {
                    DdValue: "Rejected/Rescheduled By Customer",
                  },
                  {
                    DdValue: "Shop Closed",
                  },
                  {
                    DdValue: "Stock Checking",
                  },
                  {
                    DdValue: "Wrong Invoicing",
                  },
                  {
                    DdValue: "Delivery Window Missed",
                  },
                  {
                    DdValue: "Invoice Print Issue",
                  },
                  {
                    DdValue: "Loading Issue",
                  },
                  {
                    DdValue: "Lpo Expired- Cwl Related",
                  },
                  {
                    DdValue: "Short Supply",
                  },
                  {
                    DdValue: "Temperature Issue",
                  },
                  {
                    DdValue: "Wrong Item Supply",
                  },
                  {
                    DdValue: "Wrong Route ",
                  },
                ];
                item.InvoiceStatus = item.InvoiceStatus
                  ? item.InvoiceStatus
                  : "Returned";
                item.enabled = item.Zdriverid ? true : false;
                item.ReturnDate = Formatter.ConvDateforComments(
                  item.ReturnDate
                );
                item.Selected = false;
                item.Mapdate = Formatter.ConvDateforComments(item.Mapdate);
              });
              oModel.setProperty("/Table/BillingDocDet", res);
              // BusyIndicator.hide();
            })
            .catch(function (error) {
              // BusyIndicator.hide();
              Log.error(error);
            });
        }
      },
      InonDriverID: function (oEvent) {
        var oModel = this.getView().getModel("mMainModel");

        var currentKey = oModel.getProperty("/Key/DriverID");
        var currentValue = oModel.getProperty("/input/DriverID");

        if (!oEvent.getSource().getSelectedKey()) {
          oModel.setProperty("/input/DriverID", "");
          oModel.setProperty("/Key/DriverID", "");
          oModel.setProperty("/ValueState/DriverID", "Error");
        } else {
          oModel.setProperty("/ValueState/DriverID", "None");
          oModel.setProperty("/Key/lastDriverID", currentKey);
          oModel.setProperty("/input/lastDriverID", currentValue);
        }
      },
      InonUpdateInvoice: function (ovent) {
        var that = this;
        var oModel = this.getView().getModel("mMainModel");
        // var payloadTable = [];
        // var selectedPath = oModel.getProperty("/Table/BillingDocDet");
        // selectedPath.forEach(function (item) {
        //   var mItem = item;
        //   if (item.Selected) {
        //     var payLoadItem = {
        //       ReqNo: mItem.ReqNo,
        //       InvoiceStatus: mItem.InvoiceStatus,
        //       Vbeln: mItem.Vbeln,
        //     };
        //     payloadTable.push(payLoadItem);
        //   }
        // });
        var oTable = this.byId("InPO_GR"); // your table ID
        var selectedContexts = oTable.getSelectedContexts();

        var payloadTable = [];
        selectedContexts.forEach(function (oContext) {
          var Item = oContext.getObject();
          // Convert ReturnDate properly
          var formattedReturnDate = "";
          if (Item.ReturnDate) {
            var oDate = new Date(Item.ReturnDate);

            var dd = String(oDate.getDate()).padStart(2, "0");
            var mm = String(oDate.getMonth() + 1).padStart(2, "0"); // Months are 0-based
            var yyyy = oDate.getFullYear();

            formattedReturnDate = yyyy + "-" + mm + "-" + dd + "T00:00:00";
          }

          var payLoadItem = {
            ReqNo: Item.ReqNo,
            InvoiceStatus: Item.InvoiceStatus,
            Vbeln: Item.Vbeln,
            Dvbeln: Item.Dvbeln,
            ReturnDate: formattedReturnDate,
          };
          payloadTable.push(payLoadItem);
        });
        if (payloadTable.length === 0) {
          MessageBox.error("Select the data");
        } else {
          var payload = {
            Dummy: "12",
            InvoiceLogSet: payloadTable,
          };
          var url = "/sap/opu/odata/sap/ZDM_ODATA_SRV/ReturnInvLogSet";

          Common.postAjax(url, payload, true)
            .then(function (success) {
              oModel = that.getView().getModel("mMainModel");
              var res = success.d.results;
              oModel.setProperty("/Table/BillingDocDet", res);
              // BusyIndicator.hide();
              that.onSearch();
              MessageBox.success("Invoice updated successfully");
            })
            .catch(function (error) {
              // BusyIndicator.hide();
              Log.error(error);
            });
        }
      },
      onSelectRow: function (oEvent) {
        // var ttemp = oEvent;
        var oModel = this.getView().getModel("mMainModel");

        var selectedPath = oEvent
          .getSource()
          .getParent()
          .getBindingContextPath();
        var selRow = oModel.getProperty(selectedPath);
        if (oEvent.getParameter("selected")) {
          if (Number(selRow.ReqNo)) {
            selRow.Selected = true;
          } else {
            selRow.Selected = false;
            MessageBox.error("Driver not assigned");
          }
          oModel.setProperty(selectedPath, selRow);
        }
      },
      onBilldocInput: function (oEvent) {
        var oModel = this.getView().getModel("mMainModel");
        var value = oEvent.getParameter("value");
        var billDocList = oModel.getProperty("/Key/BillDocList");
        oModel.getProperty("/Visible/searchBut", false);
        var existInput = oEvent.getSource().getTokens() || [];
        if (oEvent.getParameter("type") !== "removed") {
          existInput.push(
            new sap.m.Token({
              text: value,
              key: value,
            })
          );
          oEvent.getSource().setTokens(existInput);
          oEvent.getSource().setValue("");
          var billDocList = oModel.getProperty("/Key/BillDocList");
          billDocList.push(value);
        } else {
          var curValue = oEvent
            .getParameter("removedTokens")[0]
            .getProperty("text");
          billDocList = billDocList.filter(function (item) {
            return item !== curValue;
          });
        }
        oModel.setProperty("/Key/BillDocList", billDocList);
        if (billDocList.length > 0) {
          oModel.getProperty("/Visible/searchBut", true);
        } else {
          oModel.getProperty("/Visible/searchBut", false);
        }
      },
    });
  }
);
